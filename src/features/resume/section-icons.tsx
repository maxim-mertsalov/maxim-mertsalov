import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Cpu,
  FileBadge2,
  FileText,
  Folder,
  Globe,
  GraduationCap,
  Heart,
  Languages,
  Layers,
  PlusCircle,
  Rocket,
  Shield,
  Star,
  Terminal,
  Users,
  Wrench,
} from "lucide-react";

export type SectionIconId =
  | "summary"
  | "languages"
  | "skills"
  | "education"
  | "experience"
  | "projects"
  | "award"
  | "certificate"
  | "star"
  | "terminal"
  | "cpu"
  | "globe"
  | "book"
  | "heart"
  | "users"
  | "layers"
  | "shield"
  | "rocket"
  | "folder"
  | "custom"
  | "none";

export const SECTION_ICON_OPTIONS: { id: SectionIconId; label: string }[] = [
  { id: "summary", label: "Summary" },
  { id: "languages", label: "Languages" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Briefcase" },
  { id: "projects", label: "Code" },
  { id: "award", label: "Award" },
  { id: "certificate", label: "Certificate" },
  { id: "star", label: "Star" },
  { id: "terminal", label: "Terminal" },
  { id: "cpu", label: "Hardware" },
  { id: "globe", label: "Globe" },
  { id: "book", label: "Book" },
  { id: "heart", label: "Heart" },
  { id: "users", label: "Team" },
  { id: "layers", label: "Layers" },
  { id: "shield", label: "Security" },
  { id: "rocket", label: "Rocket" },
  { id: "folder", label: "Folder" },
  { id: "custom", label: "Plus" },
  { id: "none", label: "No icon" },
];

export function resolveSectionIconId(
  sectionKey: string,
  sectionIcons: Record<string, string>
): SectionIconId {
  const explicit = sectionIcons[sectionKey];
  if (explicit && SECTION_ICON_OPTIONS.some((o) => o.id === explicit)) {
    return explicit as SectionIconId;
  }
  if (sectionKey.startsWith("custom:")) return "custom";
  if (SECTION_ICON_OPTIONS.some((o) => o.id === sectionKey)) {
    return sectionKey as SectionIconId;
  }
  return "custom";
}

export function HtmlSectionIcon({
  id,
  color,
  size,
}: {
  id: SectionIconId;
  color: string;
  size: number;
}) {
  if (id === "none") return null;

  switch (id) {
    case "summary":
      return <FileText size={size} color={color} />;
    case "languages":
      return <Languages size={size} color={color} />;
    case "skills":
      return <Wrench size={size} color={color} />;
    case "education":
      return <GraduationCap size={size} color={color} />;
    case "experience":
      return <Briefcase size={size} color={color} />;
    case "projects":
      return <Code2 size={size} color={color} />;
    case "award":
      return <Award size={size} color={color} />;
    case "certificate":
      return <FileBadge2 size={size} color={color} />;
    case "star":
      return <Star size={size} color={color} />;
    case "terminal":
      return <Terminal size={size} color={color} />;
    case "cpu":
      return <Cpu size={size} color={color} />;
    case "globe":
      return <Globe size={size} color={color} />;
    case "book":
      return <BookOpen size={size} color={color} />;
    case "heart":
      return <Heart size={size} color={color} />;
    case "users":
      return <Users size={size} color={color} />;
    case "layers":
      return <Layers size={size} color={color} />;
    case "shield":
      return <Shield size={size} color={color} />;
    case "rocket":
      return <Rocket size={size} color={color} />;
    case "folder":
      return <Folder size={size} color={color} />;
    default:
      return <PlusCircle size={size} color={color} />;
  }
}
