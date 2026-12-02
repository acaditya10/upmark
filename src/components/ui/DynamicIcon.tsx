import type { LucideProps } from "lucide-react";
import {
  PlaySquare, CheckCircle2, ArrowRight, Send, Menu, X, Lightbulb,
  Target, PenTool, Rocket, Settings, TrendingUp, ChevronLeft, ChevronRight,
  Plus, Quote, Users, Loader2, ArrowUpRight, GalleryHorizontalEnd, LayoutGrid,
  Pause, Play, Volume2, VolumeX,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  PlaySquare, CheckCircle2, ArrowRight, Send, Menu, X, Lightbulb,
  Target, PenTool, Rocket, Settings, TrendingUp, ChevronLeft, ChevronRight,
  Plus, Quote, Users, Loader2, ArrowUpRight, GalleryHorizontalEnd, LayoutGrid,
  Pause, Play, Volume2, VolumeX,
};

/**
 * Renders a Lucide icon by name from a pre-defined map.
 * Only icons listed here are bundled — add new ones as needed.
 * This avoids the `import * as LucideIcons` pattern that pulls in all 1000+ icons.
 */
export function DynamicIcon({ name, ...props }: { name: string } & LucideProps) {
  const IconComponent = iconMap[name];
  if (!IconComponent) return null;
  return <IconComponent {...props} />;
}
