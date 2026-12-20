import { useId } from "react";

import { heroContourData } from "@/components/hero-contours-data";

/**
 * Static topographic contour texture for the hero photo band.
 *
 * Server component, decorative (`aria-hidden`). The SVG shares the photo's
 * 2000×1333 viewBox and `xMidYMax slice` so the invented elevation survey is
 * registered to `public/headshot.jpg` at every viewport. A ridge-following
 * mask feathers the lines out above the measured skyline so no ink ever
 * touches rock, snow or trees.
 */
export function HeroContours() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maskId = `hero-contours-mask-${uid}`;
  const blurId = `hero-contours-ridge-${uid}`;
  const { minor, index, cobalt, ridge, ridgeCut, labels } = heroContourData;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 2000 1333"
      preserveAspectRatio="xMidYMax slice"
      className="hero-contours pointer-events-none absolute inset-0 z-[25] h-full w-full select-none"
    >
      <defs>
        <filter
          id={blurId}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          {/* Feathers the mask edge so lines dissolve before the real ridge. */}
          <feGaussianBlur stdDeviation="50" />
        </filter>

        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="2000"
          height="1333"
        >
          {/* White shows the contours; the blurred black shape hides them. */}
          <rect width="2000" height="1333" fill="#fff" />
          <path d={ridge} fill="#000" filter={`url(#${blurId})`} />
          {/*
           * Unblurred backstop a hair above the measured skyline: the blurred
           * boundary does the dissolve, this guarantees the Gaussian tail
           * leaves zero ink on the rock, snow and trees below.
           */}
          <path d={ridgeCut} fill="#000" />
        </mask>
      </defs>

      <g
        mask={`url(#${maskId})`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={minor.join(" ")}
          className="text-foreground"
          strokeWidth={1}
          strokeOpacity={0.08}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={index.join(" ")}
          className="text-foreground"
          strokeWidth={1.25}
          strokeOpacity={0.15}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={cobalt}
          className="text-primary"
          strokeWidth={1.25}
          strokeOpacity={0.24}
          vectorEffect="non-scaling-stroke"
        />

        {labels.length > 0 ? (
          <g
            className="hero-contours-labels hidden text-foreground md:inline"
            fill="currentColor"
            fillOpacity={0.42}
            stroke="var(--background)"
            strokeWidth={12}
            strokeLinejoin="round"
            strokeOpacity={1}
            paintOrder="stroke"
            fontSize={20}
            fontWeight={500}
            letterSpacing={1.2}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="var(--font-geist-mono), ui-monospace, monospace"
          >
            {labels.map((label) => (
              <text
                key={`${label.text}-${label.x}-${label.y}`}
                x={label.x}
                y={label.y}
                transform={`rotate(${label.rotate} ${label.x} ${label.y})`}
              >
                {label.text}
              </text>
            ))}
          </g>
        ) : null}
      </g>
    </svg>
  );
}
