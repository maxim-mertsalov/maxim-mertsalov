import { Circle, Line, Path, Polygon, Polyline, Rect, Svg } from "@react-pdf/renderer";
import type { SectionIconId } from "./section-icons";

export type PdfIconName =
  | "mail"
  | "phone"
  | "pin"
  | "github"
  | "linkedin"
  | Exclude<SectionIconId, "none">;

export function PdfIcon({
  name,
  color,
  size = 9,
}: {
  name: PdfIconName;
  color: string;
  size?: number;
}) {
  const c = {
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
          <Rect x={2} y={4} width={20} height={16} rx={2} {...c} />
          <Polyline points="22,6 12,13 2,6" {...c} />
        </>
      )}
      {name === "phone" && (
        <Path
          d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"
          {...c}
        />
      )}
      {name === "pin" && (
        <>
          <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" {...c} />
          <Circle cx={12} cy={10} r={3} {...c} />
        </>
      )}
      {name === "globe" && (
        <>
          <Circle cx={12} cy={12} r={10} {...c} />
          <Line x1={2} y1={12} x2={22} y2={12} {...c} />
          <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" {...c} />
        </>
      )}
      {name === "github" && (
        <Path
          d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
          {...c}
        />
      )}
      {name === "linkedin" && (
        <>
          <Path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" {...c} />
          <Rect x={2} y={9} width={4} height={12} {...c} />
          <Circle cx={4} cy={4} r={2} {...c} />
        </>
      )}
      {name === "summary" && (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} {...c} />
          <Line x1={7} y1={8} x2={17} y2={8} {...c} />
          <Line x1={7} y1={12} x2={17} y2={12} {...c} />
          <Line x1={7} y1={16} x2={13} y2={16} {...c} />
        </>
      )}
      {name === "languages" && (
        <>
          <Path d="M5 8l6 6" {...c} />
          <Path d="M4 14l6-6 2-3" {...c} />
          <Path d="M2 5h12" {...c} />
          <Path d="M7 2h1" {...c} />
          <Path d="M22 22l-5-10-5 10" {...c} />
          <Path d="M14 18h6" {...c} />
        </>
      )}
      {name === "skills" && (
        <Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" {...c} />
      )}
      {name === "education" && (
        <>
          <Path d="M22 10v6M2 10l10-5 10 5-10 5z" {...c} />
          <Path d="M6 12v5c3 3 9 3 12 0v-5" {...c} />
        </>
      )}
      {name === "experience" && (
        <>
          <Rect x={2} y={7} width={20} height={14} rx={2} {...c} />
          <Path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" {...c} />
        </>
      )}
      {name === "projects" && (
        <>
          <Polyline points="16,18 22,12 16,6" {...c} />
          <Polyline points="8,6 2,12 8,18" {...c} />
        </>
      )}
      {name === "award" && (
        <>
          <Circle cx={12} cy={8} r={6} {...c} />
          <Path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" {...c} />
        </>
      )}
      {name === "certificate" && (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" {...c} />
          <Polyline points="14,2 14,8 20,8" {...c} />
          <Circle cx={12} cy={15} r={3} {...c} />
        </>
      )}
      {name === "star" && (
        <Polygon
          points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
          {...c}
        />
      )}
      {name === "terminal" && (
        <>
          <Polyline points="4,17 10,11 4,5" {...c} />
          <Line x1={12} y1={19} x2={20} y2={19} {...c} />
        </>
      )}
      {name === "cpu" && (
        <>
          <Rect x={5} y={5} width={14} height={14} rx={2} {...c} />
          <Rect x={9} y={9} width={6} height={6} {...c} />
          <Line x1={9} y1={1} x2={9} y2={5} {...c} />
          <Line x1={15} y1={1} x2={15} y2={5} {...c} />
          <Line x1={9} y1={19} x2={9} y2={23} {...c} />
          <Line x1={15} y1={19} x2={15} y2={23} {...c} />
          <Line x1={1} y1={9} x2={5} y2={9} {...c} />
          <Line x1={1} y1={15} x2={5} y2={15} {...c} />
          <Line x1={19} y1={9} x2={23} y2={9} {...c} />
          <Line x1={19} y1={15} x2={23} y2={15} {...c} />
        </>
      )}
      {name === "book" && (
        <>
          <Path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" {...c} />
          <Path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" {...c} />
        </>
      )}
      {name === "heart" && (
        <Path
          d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
          {...c}
        />
      )}
      {name === "users" && (
        <>
          <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" {...c} />
          <Circle cx={9} cy={7} r={4} {...c} />
          <Path d="M23 21v-2a4 4 0 0 0-3-3.87" {...c} />
          <Path d="M16 3.13a4 4 0 0 1 0 7.75" {...c} />
        </>
      )}
      {name === "layers" && (
        <>
          <Polygon points="12,2 2,7 12,12 22,7" {...c} />
          <Polyline points="2,17 12,22 22,17" {...c} />
          <Polyline points="2,12 12,17 22,12" {...c} />
        </>
      )}
      {name === "shield" && (
        <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...c} />
      )}
      {name === "rocket" && (
        <>
          <Path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" {...c} />
          <Path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" {...c} />
        </>
      )}
      {name === "folder" && (
        <Path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" {...c} />
      )}
      {name === "custom" && (
        <>
          <Circle cx={12} cy={12} r={9} {...c} />
          <Line x1={12} y1={8} x2={12} y2={16} {...c} />
          <Line x1={8} y1={12} x2={16} y2={12} {...c} />
        </>
      )}
    </Svg>
  );
}
