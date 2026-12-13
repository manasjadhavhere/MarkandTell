const menu = document.querySelector(".menu-button");
const nav = document.querySelector("#navigation");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close" : "Menu";
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(min-width: 761px)").addEventListener("change", () => setMenu(false));

const stage = document.querySelector(".stage");
const beat = document.querySelector("#beat");
const play = document.querySelector("#play");
const playText = document.querySelector("#play-text");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const beats = [
  { state: "build", title: "We Build. Identity.", description: "The three discs align into one compact identity, with the agency emblem on its face." },
  { state: "grow", title: "You Grow. Expression.", description: "The layers separate and turn, exposing the brushed-metal surfaces of the two supporting rings." },
  { state: "notice", title: "They Notice. Recognition.", description: "The three planes settle on one axis. A highlight picks out the recognisable three-person emblem." }
];
const openingDescription = stage.getAttribute("aria-label");
let step = -1;
let timer;
let running = false;
function showBeat(index) {
  step = index;
  const current = beats[index];
  stage.dataset.state = current.state;
  stage.setAttribute("aria-label", current.description);
  beat.textContent = current.title;
}
function stopSequence(reset) {
  clearTimeout(timer);
  running = false;
  play.classList.remove("playing");
  if (reset) {
    step = -1;
    stage.dataset.state = "exhibit";
    stage.setAttribute("aria-label", openingDescription);
    beat.textContent = "The identity study";
  }
  playText.textContent = reduced.matches ? "Next stage" : step < 0 ? "Play sequence" : "Replay sequence";
}
function advance() {
  if (step === beats.length - 1) {
    stopSequence(false);
    return;
  }
  showBeat(step + 1);
  timer = setTimeout(advance, 2050);
}
play.addEventListener("click", () => {
  if (reduced.matches) {
    showBeat((step + 1) % beats.length);
  } else if (running) {
    stopSequence(true);
  } else {
    step = -1;
    running = true;
    play.classList.add("playing");
    playText.textContent = "Stop sequence";
    advance();
  }
});
reduced.addEventListener("change", () => stopSequence(true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && running) stopSequence(true);
});
stopSequence(true);

function openLinkedService() {
  const service = document.getElementById(location.hash.slice(1));
  if (service?.matches(".services details")) service.open = true;
}
document.querySelectorAll(".rail a").forEach(link => {
  link.addEventListener("click", () => { document.getElementById(link.hash.slice(1)).open = true; });
});
window.addEventListener("hashchange", openLinkedService);
openLinkedService();

const dialog = document.querySelector("#enquiry");
const form = document.querySelector("#brief-form");
const select = document.querySelector("#service");
const status = form.querySelector(".status");
const services = [...document.querySelectorAll(".services details")];
services.forEach(service => {
  const label = service.querySelector("summary").textContent;
  select.add(new Option(label, label));
});
let opener;
document.querySelectorAll("[data-enquire]").forEach(button => {
  button.addEventListener("click", () => {
    setMenu(false);
    opener = button;
    status.textContent = "";
    dialog.showModal();
  });
});
document.querySelector("#close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => opener?.focus());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const brief = ["MarkandTell project brief", "", "Company or brand", data.get("company").trim(),
    "", "Area of interest", data.get("service"), "", "Project objective", data.get("goal").trim()].join("\n");
  const url = URL.createObjectURL(new Blob([brief], {type: "text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "MarkandTell-project-brief.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  status.textContent = "Your project brief is ready in your downloads.";
});
