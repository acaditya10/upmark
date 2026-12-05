import type { LucideProps } from "lucide-react";
import {
  PlaySquare, Check, CheckCircle2, ArrowRight, Send, Menu, X, Lightbulb,
  Target, PenTool, Rocket, Settings, TrendingUp, ChevronLeft, ChevronRight,
  Plus, Quote, Users, Loader2, ArrowUpRight, GalleryHorizontalEnd, LayoutGrid,
  Pause, Play, Volume2, VolumeX,
  Film, Package, Zap, Share2, Search,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  PlaySquare, Check, CheckCircle2, ArrowRight, Send, Menu, X, Lightbulb,
  Target, PenTool, Rocket, Settings, TrendingUp, ChevronLeft, ChevronRight,
  Plus, Quote, Users, Loader2, ArrowUpRight, GalleryHorizontalEnd, LayoutGrid,
  Pause, Play, Volume2, VolumeX,
  Film, Package, Zap, Share2, Search,
};

/**
 * Renders a Lucide icon by name from a pre-defined map.
 * Only icons listed here are bundled — add new ones as needed.
 * This avoids the `import * as LucideIcons` pattern that pulls in all 1000+ icons.
 */
export function DynamicIcon({ name, ...props }: { name: string } & LucideProps) {
  const IconComponent = iconMap[name] ?? iconMap.Check;
  return <IconComponent {...props} />;
}
