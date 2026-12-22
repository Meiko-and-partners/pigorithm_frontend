import type { CSSProperties, ReactNode } from "react";

interface IconProps {
  /** Phosphor icon name without the `ph-` prefix, e.g. `"wifi-high"`, or a key of `SVG_ICONS`. */
  name: string;
  weight?: "regular" | "fill";
  className?: string;
  style?: CSSProperties;
}

/**
 * Icons Phosphor lacks, from Google Material Symbols Outlined (weight 300,
 * Apache-2.0): "pig" is `savings` without the coin slot; "collar" is `watch`
 * with hour and minute hands added.
 */
const SVG_ICONS: Record<string, ReactNode> = {
  pig: <path d="M665.04-534.96q10.34-10.35 10.34-25.04t-10.34-25.04q-10.35-10.34-25.04-10.34t-25.04 10.34q-10.34 10.35-10.34 25.04t10.34 25.04q10.35 10.34 25.04 10.34t25.04-10.34ZM195-140q-31.69-109.39-63.34-217.69Q100-466 100-580q0-83.54 58.23-141.77Q216.46-780 300-780h210q27.46-36.08 65.89-58.04Q614.31-860 660-860q16.54 0 28.27 11.73T700-820q0 4.08-1.12 8.15-1.11 4.08-2.34 7.54-5.54 14.46-9.43 29.62-3.88 15.15-6.65 30.61L784.54-640H860v244.38l-109.16 35.85L685-140H500v-80H380v80H195Zm45-60h80v-80h240v80h80l62-206 98-33v-141h-40L620-720q0-20 2.5-38.5t8.27-37.12q-29 8-50.62 27.89Q558.54-747.85 547-720H300q-58 0-99 41t-41 99q0 98 27 191.5T240-200Zm240-298Z" />,
  collar: (
    <>
      <path d="M424.62-800h110.76-110.76Zm0 640h110.76-110.76Zm-45.39 60-49.38-169.69q-49.16-33.77-79.5-89.23Q220-414.38 220-480t30.35-121.08q30.34-55.46 79.5-89.23L379.23-860h201.54l49.38 169.69q49.16 33.77 79.5 89.23Q740-545.62 740-480t-30.35 121.08q-30.34 55.46-79.5 89.23L580.77-100H379.23ZM621.5-338.5Q680-397 680-480t-58.5-141.5Q563-680 480-680t-141.5 58.5Q280-563 280-480t58.5 141.5Q397-280 480-280t141.5-58.5ZM403.23-728.46q20.39-5.77 39.08-8.96 18.69-3.19 37.69-3.19 19 0 37.69 3.19 18.69 3.19 39.08 8.96L535.38-800H424.62l-21.39 71.54ZM424.62-160h110.76l21.39-71.54q-20.39 5.77-39.08 8.46-18.69 2.69-37.69 2.69-19 0-37.69-2.69-18.69-2.69-39.08-8.46L424.62-160Z" />
      <path
        d="M480-480V-610M480-480L560-430"
        fill="none"
        stroke="currentColor"
        strokeWidth={48}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

/** A Phosphor icon-font glyph, as used throughout the design, or one of the SVG icons above. */
export function Icon({ name, weight = "regular", className, style }: IconProps) {
  const svg = SVG_ICONS[name];
  if (svg) {
    return (
      <i aria-hidden="true" className={`svgicon${className ? ` ${className}` : ""}`} style={style}>
        <svg viewBox="0 -960 960 960" fill="currentColor" focusable="false">
          {svg}
        </svg>
      </i>
    );
  }
  const base = weight === "fill" ? "ph-fill" : "ph";
  return (
    <i
      aria-hidden="true"
      className={`${base} ph-${name}${className ? ` ${className}` : ""}`}
      style={style}
    />
  );
}
