import {
  Building2,
  Users,
  Megaphone,
  Plane,
  Zap,
  Monitor,
  UtensilsCrossed,
  Package,
  Tag,
  DollarSign,
  type LucideIcon,
} from "lucide-react";

export const iconOptions: { name: string; Icon: LucideIcon }[] = [
  { name: "Building2", Icon: Building2 },
  { name: "Users", Icon: Users },
  { name: "Megaphone", Icon: Megaphone },
  { name: "Plane", Icon: Plane },
  { name: "Zap", Icon: Zap },
  { name: "Monitor", Icon: Monitor },
  { name: "UtensilsCrossed", Icon: UtensilsCrossed },
  { name: "Package", Icon: Package },
  { name: "Tag", Icon: Tag },
  { name: "DollarSign", Icon: DollarSign },
];

const iconLookup: Record<string, LucideIcon> = Object.fromEntries(
  iconOptions.map((o) => [o.name, o.Icon])
);

export function getCategoryIcon(iconName: string | undefined, size = 16) {
  const Icon = (iconName && iconLookup[iconName]) || Tag;
  return <Icon size={size} />;
}
