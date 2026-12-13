"use client";

import Link from "next/link";
import { useState } from "react";
import { StudyArt, studyLabel } from "@/components/StudyArt";
import { portfolioCategories, type PortfolioCategory, type Project } from "@/content/projects";
import w from "./work.module.css";

/**
 * Renders published projects and automatically exposes category filters once
 * more than one project is published.
 */
export function WorkList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<PortfolioCategory>("All Work");

  const availableCategories = portfolioCategories.filter(
    (category) =>
      category === "All Work" ||
      projects.some((project) => project.categories.includes(category)),
  );
  const showFilters = projects.length > 1 && availableCategories.length > 2;
  const visible =
    active === "All Work"
      ? projects
      : projects.filter((project) => project.categories.includes(active));

  return (
    <>
      {showFilters && (
        <div className={w.filters} role="toolbar" aria-label="Filter projects by category">
          {availableCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={w.filterButton}
              aria-pressed={active === category}
              onClick={() => setActive(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <ul className={w.projects} data-stagger="110">
        {visible.map((project) => (
          <li key={project.slug} className="glow-shell" data-anim="scale">
            <Link href={`/work/${project.slug}`} className={`glow-inner ${w.projectLink}`} data-spotlight="flat">
              <div className={w.studies} aria-hidden="true">
                {project.studies.map((study) => (
                  <div key={study.id} className={w.study}>
                    <StudyArt id={study.id} label={studyLabel(study)} />
                  </div>
                ))}
              </div>
              <div className={w.meta}>
                <p className="mono">
                  {project.kind === "self-initiated" ? "Self-initiated concept" : "Client project"}
                </p>
                <h3>{project.title}</h3>
                <p className={w.sub}>{project.subtitle}</p>
                <p className={w.disciplines}>{project.disciplines.join(" | ")}</p>
                <p>{project.summary}</p>
                <span className="link-under">
                  {project.kind === "self-initiated" ? "Explore the concept" : "Read the case"}{" "}
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
