import {
  Aperture,
  Baby,
  Bean,
  Bone,
  Brain,
  Droplets,
  Dumbbell,
  HeartPulse,
  Microscope,
  Pill,
  Ribbon,
  ScanLine,
  Scissors,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/data/departments";

const icons: Record<IconName, LucideIcon> = {
  bone: Bone,
  stethoscope: Stethoscope,
  baby: Baby,
  syringe: Syringe,
  child: Smile,
  scalpel: Scissors,
  scope: Aperture,
  wind: Wind,
  heart: HeartPulse,
  brain: Brain,
  droplets: Droplets,
  kidney: Bean,
  ribbon: Ribbon,
  sparkles: Sparkles,
  scan: ScanLine,
  microscope: Microscope,
  dumbbell: Dumbbell,
  pill: Pill,
};

export function DeptIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className} aria-hidden />;
}
