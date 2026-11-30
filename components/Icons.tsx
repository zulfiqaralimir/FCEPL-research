// Animated inline SVG icons (animations defined in globals.css)
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const TrendIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <path className="ic-draw" d="M3 17l6-6 4 4 8-8" />
    <path className="ic-pop" d="M15 7h6v6" />
  </svg>
);
export const BarsIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <path className="ic-bar" style={{ animationDelay: "0s" }} d="M6 20V12" />
    <path className="ic-bar" style={{ animationDelay: ".2s" }} d="M12 20V5" />
    <path className="ic-bar" style={{ animationDelay: ".4s" }} d="M18 20V9" />
  </svg>
);
export const BuildingIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <path d="M4 21V5l8-2v18M12 9l8 2v10M3 21h18" />
    <path className="ic-blink" d="M8 9h1M8 13h1M16 15h1M16 18h1" />
  </svg>
);
export const NewsIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <path d="M5 4h13a1 1 0 011 1v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a1 1 0 011-1z" />
    <path className="ic-draw" d="M8 8h8M8 12h8M8 16h5" />
  </svg>
);
export const GridIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <rect className="ic-blink" x="3" y="3" width="7" height="7" rx="1.5" />
    <rect className="ic-blink" style={{ animationDelay: ".3s" }} x="14" y="3" width="7" height="7" rx="1.5" />
    <rect className="ic-blink" style={{ animationDelay: ".6s" }} x="3" y="14" width="7" height="7" rx="1.5" />
    <rect className="ic-blink" style={{ animationDelay: ".9s" }} x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
export const ExternalIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={`${className} ic-nudge`} aria-hidden>
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);
export const GlobeIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <ellipse className="ic-spin" cx="12" cy="12" rx="4" ry="9" />
    <path d="M3 12h18" />
  </svg>
);
export const FileIcon = ({ className = "h-6 w-6" }: P) => (
  <svg {...base} className={className} aria-hidden>
    <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
    <path className="ic-draw" d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);
