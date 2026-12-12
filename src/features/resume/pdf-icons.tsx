import { Circle, Line, Path, Polyline, Rect, Svg } from "@react-pdf/renderer";

export type PdfIconName =
  | "mail"
  | "phone"
  | "pin"
  | "globe"
  | "github"
  | "linkedin"
  | "summary"
  | "languages"
  | "skills"
  | "education"
  | "experience"
  | "projects"
  | "custom";

export function PdfIcon({
  name,
  color,
  size = 9,
}: {
  name: PdfIconName;
  color: string;
  size?: number;
}) {
  const common = {
    stroke: color,
    strokeWidth: 1.8,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "mail" && (
        <>
          <Rect x={2} y={4} width={20} height={16} rx={2} {...common} />
          <Polyline points="22,6 12,13 2,6" {...common} />
        </>
      )}
      {name === "phone" && (
        <Path
          d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"
          {...common}
        />
      )}
      {name === "pin" && (
        <>
          <Path
            d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
            {...common}
          />
          <Circle cx={12} cy={10} r={3} {...common} />
        </>
      )}
      {name === "globe" && (
        <>
          <Circle cx={12} cy={12} r={10} {...common} />
          <Line x1={2} y1={12} x2={22} y2={12} {...common} />
          <Path
            d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
            {...common}
          />
        </>
      )}
      {name === "github" && (
        <Path
          d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
          {...common}
        />
      )}
      {name === "linkedin" && (
        <>
          <Path
            d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"
            {...common}
          />
          <Rect x={2} y={9} width={4} height={12} {...common} />
          <Circle cx={4} cy={4} r={2} {...common} />
        </>
      )}
      {name === "summary" && (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} {...common} />
          <Line x1={7} y1={8} x2={17} y2={8} {...common} />
          <Line x1={7} y1={12} x2={17} y2={12} {...common} />
          <Line x1={7} y1={16} x2={13} y2={16} {...common} />
        </>
      )}
      {name === "languages" && (
        <>
          <Path d="M5 8l6 6" {...common} />
          <Path d="M4 14l6-6 2-3" {...common} />
          <Path d="M2 5h12" {...common} />
          <Path d="M7 2h1" {...common} />
          <Path d="M22 22l-5-10-5 10" {...common} />
          <Path d="M14 18h6" {...common} />
        </>
      )}
      {name === "skills" && (
        <>
          <Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" {...common} />
        </>
      )}
      {name === "education" && (
        <>
          <Path d="M22 10v6M2 10l10-5 10 5-10 5z" {...common} />
          <Path d="M6 12v5c3 3 9 3 12 0v-5" {...common} />
        </>
      )}
      {name === "experience" && (
        <>
          <Rect x={2} y={7} width={20} height={14} rx={2} {...common} />
          <Path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" {...common} />
        </>
      )}
      {name === "projects" && (
        <>
          <Polyline points="16,18 22,12 16,6" {...common} />
          <Polyline points="8,6 2,12 8,18" {...common} />
        </>
      )}
      {name === "custom" && (
        <>
          <Circle cx={12} cy={12} r={9} {...common} />
          <Line x1={12} y1={8} x2={12} y2={16} {...common} />
          <Line x1={8} y1={12} x2={16} y2={12} {...common} />
        </>
      )}
    </Svg>
  );
}
