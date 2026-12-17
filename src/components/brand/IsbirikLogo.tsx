import React from "react";

interface IsbirikLogoProps {
  variant?: "light" | "dark";
  showWordmark?: boolean;
  className?: string;
}

export function IsbirikLogo({
  variant = "light",
  showWordmark = true,
  className = "",
}: IsbirikLogoProps) {
  const isDark = variant === "dark";

  const primaryFill = isDark ? "#FAF9F6" : "#0F3D2E";
  const secondaryFill = isDark ? "#D6D3CD" : "#1B5E48";
  const copperFill = "#C2592B";
  const copperHighlight = "#DF7443";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Custom Architectural Interlocking "ib" Workflow Mark */}
      <svg
        className="w-9 h-9 shrink-0"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Subtle rotated diamond backdrop for silhouette character */}
        <path
          d="M14 6H44L58 20V50C58 54.4183 54.4183 58 50 58H14C9.58172 58 6 54.4183 6 50V14C6 9.58172 9.58172 6 14 6Z"
          fill={isDark ? "#1C1B1A" : "#0F3D2E"}
          stroke={isDark ? "#33312E" : "none"}
          strokeWidth={isDark ? "1.5" : "0"}
        />
        {/* Folded corner accent (craft / blueprint corner) */}
        <path
          d="M44 6L58 20H48C45.7909 20 44 18.2091 44 16V6Z"
          fill={isDark ? "#2C2A27" : "#1B5E48"}
        />

        {/* Terracotta copper spark diamond (dot of "i") */}
        <path
          d="M21 15L26.5 20.5L21 26L15.5 20.5L21 15Z"
          fill={copperFill}
        />
        <path
          d="M21 15L26.5 20.5H21V15Z"
          fill={copperHighlight}
        />

        {/* Left pillar ("i" stem with angled top bevel) */}
        <path
          d="M16 30L26 26.5V48H16V30Z"
          fill={isDark ? "#FAF9F6" : "#FAF9F6"}
        />

        {/* Interlocking modular "b" / workflow step chevron */}
        <path
          d="M31 20H40.5C45.7467 20 49.5 23.2 49.5 27.6C49.5 30.5 47.9 32.8 45.2 33.9C48.5 35 50.5 37.6 50.5 41C50.5 45.4 46.7 48 41 48H31V20Z"
          fill={isDark ? secondaryFill : "#FAF9F6"}
          fillOpacity={isDark ? "0.95" : "0.96"}
        />
        {/* Precision inner cuts inside "b" creating stacked workflow bars */}
        <rect
          x="37"
          y="25.5"
          width="6.5"
          height="5"
          rx="1.5"
          fill={isDark ? "#1C1B1A" : "#0F3D2E"}
        />
        <rect
          x="37"
          y="36.5"
          width="7.5"
          height="5.5"
          rx="1.5"
          fill={isDark ? "#1C1B1A" : "#0F3D2E"}
        />
      </svg>

      {showWordmark && (
        <span className="inline-flex flex-col leading-none">
          <span className="inline-flex items-baseline text-[22px] tracking-[-0.045em]">
            <span
              className="font-extrabold"
              style={{ color: primaryFill }}
            >
              iş
            </span>
            <span
              className="font-semibold"
              style={{ color: isDark ? "#E7E5E4" : "#141413" }}
            >
              birik
            </span>
            <span
              className="inline-block w-1.5 h-1.5 rounded-[2px] ml-0.5 mb-[2px]"
              style={{ backgroundColor: copperFill }}
              aria-hidden="true"
            />
          </span>
          <span
            className="text-[8.5px] font-semibold uppercase tracking-[0.22em] mt-0.5"
            style={{ color: isDark ? "#A8A29E" : "#78716C" }}
          >
            SEKTÖREL KOBİ OS
          </span>
        </span>
      )}
    </span>
  );
}
