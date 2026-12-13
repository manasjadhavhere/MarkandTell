import { useId } from "react";
import styles from "./CardVector.module.css";

export type CardVectorKind =
  // 8 Services
  | "brand-strategy-identity"
  | "social-media-marketing"
  | "creative-content-production"
  | "performance-marketing"
  | "website-digital-experiences"
  | "search-engine-optimisation"
  | "email-marketing-automation"
  | "integrated-marketing-campaigns"
  // 10 Industries
  | "healthcare-hospitals"
  | "real-estate"
  | "retail-consumer-brands"
  | "hospitality"
  | "education"
  | "financial-services"
  | "technology-saas"
  | "startups"
  | "professional-services"
  | "b2b-corporate"
  // About editorial cards
  | "mark"
  | "tell"
  | "focus"
  | "clarity"
  | "purpose";

/**
 * Tailored crisp editorial SVG vector art for every service, industry,
 * homepage discipline, work focus, and about card.
 */
export function CardVector({ kind }: { kind: CardVectorKind }) {
  const uid = useId().replace(/:/g, "");
  const gradSpectrum = `${uid}-spec`;
  const gradWarm = `${uid}-warm`;
  const gradCool = `${uid}-cool`;

  return (
    <div className={styles.frame} aria-hidden="true">
      <svg
        className={styles.svg}
        viewBox="0 0 240 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradSpectrum} x1="20" y1="20" x2="220" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eb9191" />
            <stop offset="50%" stopColor="#5a5ae1" />
            <stop offset="100%" stopColor="#c8ec85" />
          </linearGradient>
          <linearGradient id={gradWarm} x1="30" y1="20" x2="210" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eb9191" />
            <stop offset="100%" stopColor="#c8ec85" />
          </linearGradient>
          <linearGradient id={gradCool} x1="30" y1="20" x2="210" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5a5ae1" />
            <stop offset="100%" stopColor="#c8ec85" />
          </linearGradient>
        </defs>

        {/* Subtle corner ticks common across studio frames */}
        <path
          d="M16 24V16H24M216 16H224V24M16 136V144H24M216 144H224V136"
          stroke="#ffffff"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {kind === "brand-strategy-identity" && (
          <g>
            {/* Brand grid proportions + compass prism + palette swatches */}
            <circle cx="108" cy="80" r="52" stroke="#ffffff" strokeOpacity="0.12" strokeDasharray="3 5" />
            <path d="M52 80H164M108 24V136" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="1" />
            {/* Central Triangle Prism Mark */}
            <polygon
              points="108,34 150,108 66,108"
              fill="#5a5ae1"
              fillOpacity="0.12"
              stroke={`url(#${gradSpectrum})`}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="108,56 130,96 86,96"
              fill="#eb9191"
              fillOpacity="0.14"
              stroke="#ffffff"
              strokeOpacity="0.7"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="108" cy="81" r="5" fill="#c8ec85" />
            {/* Swatch / Typography specimen card */}
            <rect x="158" y="42" width="52" height="76" rx="8" fill="#14161b" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.3" />
            <circle cx="174" cy="58" r="5" fill="#eb9191" />
            <circle cx="187" cy="58" r="5" fill="#5a5ae1" />
            <circle cx="200" cy="58" r="5" fill="#c8ec85" />
            <path d="M168 76H198M168 86H190M168 96H184" stroke="#e4e9f0" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
            <rect x="168" y="104" width="32" height="5" rx="2.5" fill={`url(#${gradWarm})`} />
          </g>
        )}

        {kind === "social-media-marketing" && (
          <g>
            {/* Social broadcast megaphone + feed cards + heart/share reaction nodes */}
            <circle cx="120" cy="80" r="54" stroke="#5a5ae1" strokeOpacity="0.22" strokeDasharray="3 5" />
            {/* Central Megaphone */}
            <path
              d="M62 76L114 50V110L62 88V76Z"
              fill="#eb9191"
              fillOpacity="0.18"
              stroke="#eb9191"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="46" y="74" width="16" height="16" rx="4" fill="#14161b" stroke="#e4e9f0" strokeWidth="1.6" />
            <path d="M62 88L70 112H58L53 90" stroke="#e4e9f0" strokeWidth="1.6" strokeLinejoin="round" />
            {/* Broadcast waves */}
            <path d="M124 62C132 70 132 90 124 98" stroke="#c8ec85" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M134 50C147 64 147 96 134 110" stroke="#5a5ae1" strokeWidth="2" strokeLinecap="round" />
            {/* Connected Social Reaction & Feed Cards */}
            <rect x="154" y="34" width="50" height="32" rx="7" fill="#14161b" stroke="#eb9191" strokeOpacity="0.7" strokeWidth="1.4" />
            <path d="M170 51C166 47 166 43 170 43C172 43 173.5 44.5 174 45.5C174.5 44.5 176 43 178 43C182 43 182 47 178 51L174 55L170 51Z" fill="#eb9191" />
            <path d="M186 48H196M186 54H193" stroke="#e4e9f0" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="156" y="92" width="52" height="34" rx="7" fill="#14161b" stroke="#c8ec85" strokeOpacity="0.7" strokeWidth="1.4" />
            <circle cx="170" cy="109" r="5" fill="#5a5ae1" />
            <path d="M180 105H198M180 113H192" stroke="#e4e9f0" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M144 65L154 52M144 95L156 106" stroke="#ffffff" strokeOpacity="0.32" strokeDasharray="2 3" />
          </g>
        )}

        {kind === "creative-content-production" && (
          <g>
            {/* Camera Clapperboard + Aperture Play Frame + Vector Pen Curve */}
            <rect x="44" y="42" width="108" height="78" rx="10" fill="#14161b" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.6" />
            {/* Clapper top stripes */}
            <path d="M44 58H152" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="1.4" />
            <path d="M62 42L70 58M84 42L92 58M106 42L114 58M128 42L136 58" stroke="#eb9191" strokeWidth="2.2" strokeLinecap="round" />
            {/* Play Iris */}
            <circle cx="98" cy="88" r="21" fill="#5a5ae1" fillOpacity="0.15" stroke={`url(#${gradSpectrum})`} strokeWidth="1.8" />
            <polygon points="93,79 110,88 93,97" fill="#c8ec85" />
            {/* Bezier Pen Vector Overlay on right */}
            <rect x="138" y="64" width="60" height="58" rx="9" fill="#14161b" stroke="#c8ec85" strokeOpacity="0.65" strokeWidth="1.4" />
            <path d="M148 106C158 76 178 106 188 76" stroke="#eb9191" strokeWidth="2" strokeLinecap="round" />
            <circle cx="148" cy="106" r="3.2" fill="#ffffff" />
            <circle cx="188" cy="76" r="3.2" fill="#ffffff" />
            <path d="M156 76H180" stroke="#5a5ae1" strokeWidth="1.3" strokeDasharray="2 3" />
            <rect x="165.5" y="73.5" width="5" height="5" fill="#c8ec85" />
          </g>
        )}

        {kind === "performance-marketing" && (
          <g>
            {/* Bullseye target + rising ROI bars + sharp upward arrow */}
            <circle cx="172" cy="54" r="34" fill="#5a5ae1" fillOpacity="0.1" stroke="#5a5ae1" strokeWidth="1.5" />
            <circle cx="172" cy="54" r="22" stroke="#eb9191" strokeWidth="1.6" />
            <circle cx="172" cy="54" r="10" fill="#c8ec85" fillOpacity="0.25" stroke="#c8ec85" strokeWidth="1.8" />
            <circle cx="172" cy="54" r="3.5" fill="#c8ec85" />
            {/* Ascending Bars */}
            <rect x="40" y="104" width="18" height="24" rx="4" fill="#14161b" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.4" />
            <rect x="66" y="88" width="18" height="40" rx="4" fill="#14161b" stroke="#5a5ae1" strokeOpacity="0.7" strokeWidth="1.4" />
            <rect x="92" y="72" width="18" height="56" rx="4" fill="#14161b" stroke="#eb9191" strokeOpacity="0.8" strokeWidth="1.4" />
            <rect x="118" y="54" width="18" height="74" rx="4" fill="#c8ec85" fillOpacity="0.16" stroke="#c8ec85" strokeWidth="1.6" />
            {/* Upward Growth Arrow hitting target */}
            <path d="M36 98L84 68L108 78L165 56" stroke={`url(#${gradWarm})`} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M155 53L167 55L160 66" stroke="#c8ec85" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {kind === "website-digital-experiences" && (
          <g>
            {/* Desktop Wireframe Browser + Overlapping Mobile Screen + Cursor */}
            <rect x="34" y="30" width="142" height="96" rx="10" fill="#14161b" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.6" />
            <path d="M34 48H176" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1.2" />
            <circle cx="46" cy="39" r="2.5" fill="#eb9191" />
            <circle cx="55" cy="39" r="2.5" fill="#c8ec85" />
            <circle cx="64" cy="39" r="2.5" fill="#5a5ae1" />
            {/* Layout skeleton */}
            <rect x="46" y="58" width="64" height="32" rx="5" fill="#5a5ae1" fillOpacity="0.16" stroke="#5a5ae1" strokeWidth="1.2" />
            <rect x="46" y="98" width="38" height="16" rx="4" fill="#eb9191" fillOpacity="0.22" stroke="#eb9191" strokeWidth="1.2" />
            <rect x="90" y="98" width="52" height="16" rx="4" fill="#ffffff" fillOpacity="0.06" stroke="#ffffff" strokeOpacity="0.2" />
            <path d="M118 62H162M118 72H154M118 82H144" stroke="#e4e9f0" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
            {/* Mobile Device Overlay */}
            <rect x="156" y="56" width="50" height="78" rx="8" fill="#0f1116" stroke={`url(#${gradSpectrum})`} strokeWidth="1.8" />
            <rect x="165" y="66" width="32" height="22" rx="4" fill="#c8ec85" fillOpacity="0.2" stroke="#c8ec85" strokeWidth="1.1" />
            <path d="M166 98H196M166 107H188" stroke="#e4e9f0" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
            {/* Interactive Pointer Cursor */}
            <polygon points="104,96 104,116 110,111 116,120 120,118 114,109 122,107" fill="#c8ec85" stroke="#0c0d0f" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        )}

        {kind === "search-engine-optimisation" && (
          <g>
            {/* Search bar + #1 Ranked SERP card + Optical Magnifying Lens */}
            <rect x="34" y="30" width="136" height="22" rx="11" fill="#14161b" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.4" />
            <circle cx="48" cy="41" r="4.5" stroke="#c8ec85" strokeWidth="1.6" />
            <path d="M51.5 44.5L55 48" stroke="#c8ec85" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M64 41H134" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
            {/* Ranked Results */}
            <rect x="34" y="62" width="114" height="22" rx="6" fill="#c8ec85" fillOpacity="0.16" stroke="#c8ec85" strokeWidth="1.6" />
            <text x="44" y="77" fill="#c8ec85" fontSize="10" fontWeight="700" fontFamily="monospace">#1</text>
            <path d="M64 73H130" stroke="#e4e9f0" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="34" y="92" width="102" height="16" rx="5" fill="#14161b" stroke="#ffffff" strokeOpacity="0.2" />
            <path d="M44 100H118" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="34" y="114" width="90" height="16" rx="5" fill="#14161b" stroke="#ffffff" strokeOpacity="0.16" />
            <path d="M44 122H106" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.8" strokeLinecap="round" />
            {/* Bold Magnifying Glass */}
            <circle cx="164" cy="76" r="28" fill="#5a5ae1" fillOpacity="0.16" stroke={`url(#${gradSpectrum})`} strokeWidth="2.6" />
            <path d="M154 76L164 66L174 76M164 66V88" stroke="#c8ec85" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M184 96L204 116" stroke="#eb9191" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}

        {kind === "email-marketing-automation" && (
          <g>
            {/* Email Envelope + Automated Workflow Flowchart Branches */}
            <rect x="74" y="28" width="92" height="54" rx="8" fill="#14161b" stroke={`url(#${gradSpectrum})`} strokeWidth="1.8" />
            <path d="M77 33L120 60L163 33" stroke="#eb9191" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Automation connector tree */}
            <path d="M120 82V98M62 98H178M62 98V110M120 98V110M178 98V110" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="120" cy="98" r="4" fill="#c8ec85" />
            {/* 3 Automated Nodes */}
            <rect x="38" y="110" width="48" height="24" rx="6" fill="#5a5ae1" fillOpacity="0.2" stroke="#5a5ae1" strokeWidth="1.5" />
            <path d="M50 122H74" stroke="#e4e9f0" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="96" y="110" width="48" height="24" rx="6" fill="#c8ec85" fillOpacity="0.18" stroke="#c8ec85" strokeWidth="1.5" />
            <path d="M113 122L118 127L128 117" stroke="#c8ec85" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="154" y="110" width="48" height="24" rx="6" fill="#eb9191" fillOpacity="0.2" stroke="#eb9191" strokeWidth="1.5" />
            <path d="M166 122H190" stroke="#e4e9f0" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {kind === "integrated-marketing-campaigns" && (
          <g>
            {/* Central Idea Hub wired cleanly to 4 campaign touchpoints */}
            <circle cx="120" cy="80" r="52" stroke="#ffffff" strokeOpacity="0.1" strokeDasharray="3 4" />
            <circle cx="120" cy="80" r="32" stroke="#5a5ae1" strokeOpacity="0.28" strokeWidth="1.2" />
            {/* Radial connections */}
            <path d="M62 46L102 68M178 46L138 68M62 114L102 92M178 114L138 92" stroke={`url(#${gradSpectrum})`} strokeWidth="1.6" strokeDasharray="3 3" />
            {/* Central Hexagon Core */}
            <polygon points="120,60 137,70 137,90 120,100 103,90 103,70" fill="#14161b" stroke={`url(#${gradSpectrum})`} strokeWidth="2.2" />
            <circle cx="120" cy="80" r="6" fill="#c8ec85" />
            {/* 4 Channel Touchpoint Badges */}
            <rect x="34" y="30" width="38" height="26" rx="6" fill="#14161b" stroke="#eb9191" strokeWidth="1.5" />
            <path d="M43 43H63" stroke="#eb9191" strokeWidth="2" strokeLinecap="round" />
            <rect x="168" y="30" width="38" height="26" rx="6" fill="#14161b" stroke="#c8ec85" strokeWidth="1.5" />
            <polygon points="183,38 193,43 183,48" fill="#c8ec85" />
            <rect x="34" y="104" width="38" height="26" rx="6" fill="#14161b" stroke="#5a5ae1" strokeWidth="1.5" />
            <circle cx="53" cy="117" r="5" stroke="#5a5ae1" strokeWidth="1.6" />
            <rect x="168" y="104" width="38" height="26" rx="6" fill="#14161b" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
            <path d="M177 121L184 115L190 119L197 111" stroke="#c8ec85" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {kind === "healthcare-hospitals" && (
          <g>
            {/* Medical Cross Shield + Crisp Coral ECG Heartbeat Waveform */}
            <path
              d="M120 24L168 42V80C168 110 146 130 120 140C94 130 72 110 72 80V42L120 24Z"
              fill="#5a5ae1"
              fillOpacity="0.12"
              stroke="#5a5ae1"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Medical Plus */}
            <path
              d="M111 48H129V66H147V84H129V102H111V84H93V66H111V48Z"
              fill="#14161b"
              stroke="#ffffff"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Live ECG Pulse Wave */}
            <path
              d="M34 84H88L98 66L110 102L122 52L134 94L144 84H206"
              stroke="#eb9191"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="206" cy="84" r="3.5" fill="#c8ec85" />
          </g>
        )}

        {kind === "real-estate" && (
          <g>
            {/* Architectural Skyline Towers + Blueprint Dimension Lines */}
            <path d="M34 128H206" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
            {/* Left Building */}
            <rect x="52" y="64" width="42" height="64" rx="3" fill="#14161b" stroke="#5a5ae1" strokeWidth="1.6" />
            <path d="M62 76H84M62 88H84M62 100H84M62 112H84" stroke="#5a5ae1" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
            {/* Center Tall Modern Tower */}
            <rect x="98" y="34" width="48" height="94" rx="3" fill="#14161b" stroke={`url(#${gradSpectrum})`} strokeWidth="2" />
            <path d="M122 22V34" stroke="#c8ec85" strokeWidth="2" strokeLinecap="round" />
            <path d="M108 50H136M108 64H136M108 78H136M108 92H136M108 106H136" stroke="#eb9191" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
            {/* Right Modern Pavilion */}
            <rect x="150" y="78" width="40" height="50" rx="3" fill="#14161b" stroke="#c8ec85" strokeWidth="1.6" />
            <path d="M160 92H180M160 104H180" stroke="#c8ec85" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
            {/* Blueprint pin */}
            <circle cx="170" cy="48" r="7" fill="#eb9191" fillOpacity="0.22" stroke="#eb9191" strokeWidth="1.6" />
            <circle cx="170" cy="48" r="2.2" fill="#eb9191" />
          </g>
        )}

        {kind === "retail-consumer-brands" && (
          <g>
            {/* Boutique Shopping Tote Bag + Brand Hangtag + Sparkles */}
            <path
              d="M72 58H148L156 128H64L72 58Z"
              fill="#14161b"
              stroke={`url(#${gradWarm})`}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M90 58V44C90 33 130 33 130 44V58" stroke="#eb9191" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M88 86H132" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.5" strokeLinecap="round" />
            {/* Price / Brand Tag */}
            <path
              d="M144 68L178 68L196 92L178 116L144 116V68Z"
              fill="#5a5ae1"
              fillOpacity="0.18"
              stroke="#c8ec85"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="156" cy="92" r="4" fill="#c8ec85" />
            <path d="M166 86L180 98" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
            {/* Brand Star Spark */}
            <path d="M52 44L55 52L63 55L55 58L52 66L49 58L41 55L49 52Z" fill="#c8ec85" />
          </g>
        )}

        {kind === "hospitality" && (
          <g>
            {/* Concierge Service Bell + Warm Arched Sanctuary Doorway */}
            <path
              d="M66 112V68C66 38 174 38 174 68V112"
              stroke="#ffffff"
              strokeOpacity="0.18"
              strokeWidth="1.4"
            />
            {/* Concierge Bell */}
            <path
              d="M76 106C76 74 164 74 164 106H76Z"
              fill="#eb9191"
              fillOpacity="0.16"
              stroke={`url(#${gradWarm})`}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="64" y="106" width="112" height="10" rx="5" fill="#14161b" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.4" />
            <path d="M120 70V62M112 62H128" stroke="#c8ec85" strokeWidth="2.2" strokeLinecap="round" />
            {/* 3 Warm Hospitality Stars above */}
            <circle cx="96" cy="44" r="3" fill="#eb9191" />
            <circle cx="120" cy="36" r="4" fill="#c8ec85" />
            <circle cx="144" cy="44" r="3" fill="#5a5ae1" />
            {/* Calm reflection lines */}
            <path d="M78 126H162M94 134H146" stroke="#eb9191" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {kind === "education" && (
          <g>
            {/* Graduation Mortarboard Cap over Open Book */}
            {/* Cap */}
            <polygon points="120,26 174,48 120,70 66,48" fill="#5a5ae1" fillOpacity="0.2" stroke={`url(#${gradSpectrum})`} strokeWidth="2" strokeLinejoin="round" />
            <path d="M88 57V72C88 80 152 80 152 72V57" stroke="#c8ec85" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M168 50V74" stroke="#eb9191" strokeWidth="2" strokeLinecap="round" />
            <circle cx="168" cy="77" r="3.5" fill="#eb9191" />
            {/* Open Book below */}
            <path
              d="M52 94C76 86 102 92 120 104C138 92 164 86 188 94V132C164 124 138 130 120 138C102 130 76 124 52 132V94Z"
              fill="#14161b"
              stroke="#ffffff"
              strokeOpacity="0.35"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M120 104V138" stroke="#5a5ae1" strokeWidth="1.8" />
            <path d="M68 104C82 100 96 103 108 109M68 116C82 112 96 115 108 121M172 104C158 100 144 103 132 109M172 116C158 112 144 115 132 121" stroke="#c8ec85" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {kind === "financial-services" && (
          <g>
            {/* Bank Pediment Shield + Ascending Bars + Exponential Growth Line */}
            <rect x="44" y="102" width="16" height="26" rx="3" fill="#14161b" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.3" />
            <rect x="68" y="88" width="16" height="40" rx="3" fill="#14161b" stroke="#5a5ae1" strokeWidth="1.4" />
            <rect x="92" y="70" width="16" height="58" rx="3" fill="#14161b" stroke="#eb9191" strokeWidth="1.4" />
            <rect x="116" y="48" width="16" height="80" rx="3" fill="#c8ec85" fillOpacity="0.16" stroke="#c8ec85" strokeWidth="1.6" />
            {/* Exponential line */}
            <path d="M40 94L76 78L102 58L134 32" stroke="#c8ec85" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="134" cy="32" r="3.5" fill="#eb9191" />
            {/* Vault Shield */}
            <path
              d="M172 44L202 56V82C202 102 188 116 172 124C156 116 142 102 142 82V56L172 44Z"
              fill="#14161b"
              stroke={`url(#${gradSpectrum})`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="172" cy="82" r="11" stroke="#eb9191" strokeWidth="1.6" />
            <path d="M172 76V88M168 80H176M168 84H176" stroke="#c8ec85" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}

        {kind === "technology-saas" && (
          <g>
            {/* Cloud Architecture + Code Window + Connected Nodes */}
            <path
              d="M72 74C58 74 48 64 48 52C48 41 56 32 67 30C72 20 84 16 96 20C106 23 113 32 114 42C124 44 132 52 132 62C132 70 125 74 116 74H72Z"
              fill="#5a5ae1"
              fillOpacity="0.15"
              stroke="#5a5ae1"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Code API Card */}
            <rect x="86" y="64" width="112" height="66" rx="10" fill="#14161b" stroke={`url(#${gradSpectrum})`} strokeWidth="1.8" />
            <path d="M114 88L102 98L114 108M170 88L182 98L170 108M146 84L138 112" stroke="#c8ec85" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Circuit Trace Nodes */}
            <path d="M62 74V104H86" stroke="#eb9191" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="62" cy="104" r="4" fill="#eb9191" />
            <circle cx="198" cy="96" r="4" fill="#c8ec85" />
          </g>
        )}

        {kind === "startups" && (
          <g>
            {/* Ascending Rocket Ship + Trajectory Grid */}
            <path d="M40 128C78 122 108 106 144 68" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* Rocket tilted up-right */}
            <g transform="translate(124,74) rotate(42)">
              <path
                d="M0 -42C14 -24 16 6 12 24H-12C-16 6 -14 -24 0 -42Z"
                fill="#14161b"
                stroke={`url(#${gradSpectrum})`}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M-12 10L-24 26H-12M12 10L24 26H12" fill="#eb9191" fillOpacity="0.22" stroke="#eb9191" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="0" cy="-10" r="6" fill="#5a5ae1" fillOpacity="0.35" stroke="#c8ec85" strokeWidth="1.6" />
              {/* Flame */}
              <path d="M-6 26L0 44L6 26" fill="#eb9191" />
            </g>
            {/* Milestone stars */}
            <circle cx="52" cy="46" r="3" fill="#c8ec85" />
            <circle cx="186" cy="40" r="4" fill="#eb9191" />
            <circle cx="192" cy="112" r="3" fill="#5a5ae1" />
          </g>
        )}

        {kind === "professional-services" && (
          <g>
            {/* Architectural Advisory Pediment Pillars + Briefcase/Balance */}
            <polygon points="120,26 184,50 56,50" fill="#5a5ae1" fillOpacity="0.16" stroke={`url(#${gradSpectrum})`} strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="58" y="122" width="124" height="10" rx="3" fill="#14161b" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1.4" />
            {/* 3 Advisory Columns */}
            <rect x="72" y="56" width="16" height="60" rx="2" fill="#14161b" stroke="#eb9191" strokeWidth="1.5" />
            <rect x="112" y="56" width="16" height="60" rx="2" fill="#14161b" stroke="#c8ec85" strokeWidth="1.6" />
            <rect x="152" y="56" width="16" height="60" rx="2" fill="#14161b" stroke="#5a5ae1" strokeWidth="1.5" />
            <path d="M80 64V108M120 64V108M160 64V108" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1.2" />
            <circle cx="120" cy="40" r="3.5" fill="#c8ec85" />
          </g>
        )}

        {kind === "b2b-corporate" && (
          <g>
            {/* Twin Interlocked Enterprise Hubs + Corporate Nodes */}
            <rect x="40" y="42" width="60" height="76" rx="10" fill="#14161b" stroke="#5a5ae1" strokeWidth="1.8" />
            <path d="M54 60H86M54 74H86M54 88H76M54 102H82" stroke="#5a5ae1" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="140" y="42" width="60" height="76" rx="10" fill="#14161b" stroke="#eb9191" strokeWidth="1.8" />
            <path d="M154 60H186M154 74H186M154 88H176M154 102H182" stroke="#eb9191" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
            {/* Central Handshake / Alignment Bridge */}
            <path d="M100 66H140M100 94H140" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.8" strokeDasharray="3 3" />
            <circle cx="120" cy="80" r="14" fill="#0c0d0f" stroke={`url(#${gradSpectrum})`} strokeWidth="2.2" />
            <path d="M114 80L118 84L127 75" stroke="#c8ec85" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {kind === "mark" && (
          <g>
            {/* Bold Emblem Stamp inside drafting guide */}
            <circle cx="120" cy="80" r="50" stroke="#eb9191" strokeOpacity="0.35" strokeDasharray="4 4" />
            <polygon points="120,38 160,108 80,108" fill="#eb9191" fillOpacity="0.16" stroke={`url(#${gradWarm})`} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="120" cy="38" r="5" fill="#eb9191" />
            <circle cx="80" cy="108" r="5" fill="#5a5ae1" />
            <circle cx="160" cy="108" r="5" fill="#c8ec85" />
          </g>
        )}

        {kind === "tell" && (
          <g>
            {/* Dialogue Waveforms + Editorial Story Cards */}
            <rect x="44" y="44" width="96" height="58" rx="12" fill="#14161b" stroke="#5a5ae1" strokeWidth="1.8" />
            <path d="M62 64H122M62 76H112M62 88H96" stroke="#e4e9f0" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
            <path d="M150 58C164 68 164 92 150 102M166 46C186 64 186 96 166 114" stroke={`url(#${gradCool})`} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {kind === "focus" && (
          <g>
            <circle cx="120" cy="80" r="46" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.5" />
            <circle cx="120" cy="80" r="28" stroke="#eb9191" strokeWidth="1.8" strokeDasharray="4 4" />
            <circle cx="120" cy="80" r="8" fill="#c8ec85" />
            <path d="M120 22V44M120 116V138M62 80H84M156 80H178" stroke="#eb9191" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {kind === "clarity" && (
          <g>
            <path d="M36 92L94 74" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="120,34 156,112 84,112" fill="#5a5ae1" fillOpacity="0.16" stroke="#e4e9f0" strokeWidth="2" strokeLinejoin="round" />
            <path d="M142 74L204 54M146 84L204 84M150 96L204 114" stroke={`url(#${gradSpectrum})`} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {kind === "purpose" && (
          <g>
            <circle cx="120" cy="80" r="46" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" />
            <polygon points="120,34 134,80 120,126 106,80" fill="#14161b" stroke={`url(#${gradSpectrum})`} strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="120,34 134,80 106,80" fill="#eb9191" fillOpacity="0.7" />
            <circle cx="120" cy="80" r="5" fill="#c8ec85" />
          </g>
        )}
      </svg>
    </div>
  );
}
