import React from "react";

export default function PixelGoldfishIcon({
  className = "w-8 h-8",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} pixelated`}
      aria-hidden="true"
    >
      {/* Flowing tail */}
      <rect x="1" y="4" width="2" height="2" fill="#FED7AA" />
      <rect x="2" y="6" width="2" height="4" fill="#FB923C" />
      <rect x="1" y="10" width="2" height="2" fill="#FED7AA" />
      {/* Dorsal fin */}
      <rect x="6" y="3" width="4" height="2" fill="#FDE047" />
      {/* Body */}
      <rect x="4" y="5" width="8" height="6" fill="#FF6B2B" />
      <rect x="6" y="4" width="5" height="8" fill="#FF6B2B" />
      <rect x="12" y="6" width="2" height="4" fill="#FB923C" />
      {/* Shimmer highlight */}
      <rect x="6" y="5" width="4" height="2" fill="#FDBA74" />
      <rect x="5" y="9" width="4" height="2" fill="#FFF7ED" />
      {/* Eye */}
      <rect x="10" y="6" width="2" height="2" fill="#FFFFFF" />
      <rect x="11" y="7" width="1" height="1" fill="#07131D" />
    </svg>
  );
}
