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
  const boxFill = isDark ? "#FAF9F6" : "#0F3D2E";
  const barFill = isDark ? "#0F3D2E" : "#FAF9F6";
  const textFill = isDark ? "text-[#FAF9F6]" : "text-[#141413]";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg className="w-8 h-8 shrink-0" viewBox="0 0 128 128" fill="none" aria-hidden="true">
        <rect width="128" height="128" rx="26" fill={boxFill} />
        <rect x="34" y="54" width="22" height="44" rx="5" fill={barFill} />
        <rect x="68" y="30" width="26" height="68" rx="5" fill={barFill} />
        <rect x="34" y="30" width="22" height="17" rx="5" fill="#C2592B" />
      </svg>
      {showWordmark && (
        <span className={`text-[21px] font-bold tracking-[-0.04em] ${textFill}`}>
          işbirik
        </span>
      )}
    </span>
  );
}
