import {
  Sparkles,
  Droplets,
  Zap,
  Wrench,
  Hammer,
  UtensilsCrossed,
  Paintbrush,
  Sprout,
  Briefcase,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Droplets,
  Zap,
  Wrench,
  Hammer,
  UtensilsCrossed,
  Paintbrush,
  Sprout,
};

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Briefcase;
  return <Icon className={className} />;
}
