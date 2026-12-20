import {
  Atom, BadgeCheck, BarChart3, BatteryCharging, BookA, BookOpen, Bus, CalendarCheck, Calculator, Car, ClipboardCheck, CloudFog, Cog, Compass, Cpu, Crown,
  Droplets, Factory, Fan, Flag, FlaskConical, Gauge, Globe, GraduationCap, HelpCircle, Home, Leaf, Lightbulb, Network, NotebookPen, Pickaxe, Plug, PlugZap,
  Power, Recycle, Rocket, SlidersHorizontal, Sprout, Star, Sun, Thermometer, Trophy, Waves, Wind, Wrench, Zap, Award, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  Atom, BadgeCheck, BarChart3, BatteryCharging, BookA, BookOpen, Bus, CalendarCheck, Calculator, Car, ClipboardCheck, CloudFog, Cog, Compass, Cpu, Crown,
  Droplets, Factory, Fan, Flag, FlaskConical, Gauge, Globe, GraduationCap, HelpCircle, Home, Leaf, Lightbulb, Network, NotebookPen, Pickaxe, Plug, PlugZap,
  Power, Recycle, Rocket, SlidersHorizontal, Sprout, Star, Sun, Thermometer, Trophy, Waves, Wind, Wrench, Zap,
};

export function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  const Cmp = MAP[name] ?? Award;
  return <Cmp size={size} className={className} aria-hidden="true" />;
}
