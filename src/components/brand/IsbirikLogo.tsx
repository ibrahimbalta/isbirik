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

  const dotFill = isDark ? "#DF7443" : "#C2592B";
  const primaryBar = isDark ? "#FAF9F6" : "#0F3D2E";
  const secondaryBar = isDark ? "#A8A29E" : "#1C5E47";

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Concept 7 — Modern Kapsül B Mark */}
      <svg
        className="w-10 h-10 shrink-0"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="8" y="10" width="14" height="14" rx="7" fill={dotFill} />
        <rect x="8" y="30" width="14" height="24" rx="7" fill={primaryBar} />
        <rect x="28" y="10" width="28" height="18" rx="9" fill={primaryBar} />
        <rect x="28" y="34" width="28" height="20" rx="10" fill={secondaryBar} />
      </svg>

      {showWordmark && (
        <span className="inline-flex flex-col justify-center">
          <span
            className="inline-flex items-baseline text-[24px] font-extrabold tracking-[-0.04em] leading-[1.08]"
            style={{ color: isDark ? "#FAF9F6" : "#0F3D2E" }}
            aria-label="İşbirik"
          >
            {/* Custom tall capital capsule İ matching the emblem's signature dot + pill */}
            <svg
              className="w-[8.5px] h-[25px] mr-[2px] shrink-0 translate-y-[1px]"
              viewBox="0 0 12 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="6" cy="4.2" r="3.4" fill={dotFill} />
              <rect x="2.4" y="10" width="7.2" height="23.2" rx="3.6" fill={primaryBar} />
            </svg>
            <span>şbirik</span>
          </span>
          <span
            className="text-[11.5px] font-medium tracking-[0.005em] leading-none mt-1"
            style={{ color: isDark ? "#E7E5E4" : "#141413" }}
          >
            İşinizi basitçe yönetin
          </span>
        </span>
      )}
    </span>
  );
}
