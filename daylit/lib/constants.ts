import {
  Bell,
  Briefcase,
  Cake,
  Flag,
  GraduationCap,
  Tag,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { CalendarEffect } from "@/types/calendar";
import type { EventCategory } from "@/types/event";
import type { Preferences } from "@/types/preferences";
import type { TaskPriority } from "@/types/task";

export const STORAGE_KEYS = {
  events: "daylit:events:v1",
  notes: "daylit:notes:v1",
  tasks: "daylit:tasks:v1",
  countdowns: "daylit:countdowns:v1",
  preferences: "daylit:preferences:v1",
} as const;

export const STORAGE_VERSION = 1;

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "system",
  soundEnabled: true,
  volume: 0.8,
  celebrationAutoplay: false,
  weekStart: 0,
  hour12: true,
  showSeconds: true,
  showCompletedTasks: true,
};

export const GITHUB_URL = process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/swastikjha008-jpg";

/** The 18 upstream celebration effects, in the order the picker lists them. */
export const EFFECTS: readonly { value: CalendarEffect; label: string }[] = [
  { value: "balloons", label: "Balloons" },
  { value: "confetti", label: "Confetti" },
  { value: "fireworks", label: "Fireworks" },
  { value: "hearts", label: "Hearts" },
  { value: "glitter", label: "Glitter" },
  { value: "snow", label: "Snow" },
  { value: "petals", label: "Petals" },
  { value: "colours", label: "Colour powder" },
  { value: "lights", label: "Festival lights" },
  { value: "lanterns", label: "Lanterns" },
  { value: "candles", label: "Candles" },
  { value: "crescent", label: "Crescent moon" },
  { value: "kites", label: "Kites" },
  { value: "bonfire", label: "Bonfire" },
  { value: "splash", label: "Water splash" },
  { value: "eggs", label: "Easter eggs" },
  { value: "bats", label: "Bats" },
  { value: "prank", label: "Upside-down prank" },
];
export const EFFECT_VALUES: readonly CalendarEffect[] = EFFECTS.map((e) => e.value);
export const effectLabel = (e: CalendarEffect | null) => EFFECTS.find((x) => x.value === e)?.label ?? "None";

/** Sunlit, restrained palette. Colour never carries meaning alone: categories also have an icon and a name. */
export const EVENT_COLORS = [
  { value: "#ff7a45", name: "Sunrise" },
  { value: "#ff3b30", name: "Red" },
  { value: "#ffb23f", name: "Amber" },
  { value: "#34c759", name: "Green" },
  { value: "#0a84ff", name: "Blue" },
  { value: "#5e5ce6", name: "Indigo" },
  { value: "#bf5af2", name: "Purple" },
  { value: "#8e8e93", name: "Graphite" },
] as const;

export const CATEGORY_META: Record<EventCategory, { icon: LucideIcon; color: string }> = {
  Personal: { icon: User, color: "#0a84ff" },
  Work: { icon: Briefcase, color: "#5e5ce6" },
  Education: { icon: GraduationCap, color: "#34c759" },
  Birthday: { icon: Cake, color: "#ff7a45" },
  Meeting: { icon: Users, color: "#bf5af2" },
  Deadline: { icon: Flag, color: "#ff3b30" },
  Reminder: { icon: Bell, color: "#ffb23f" },
  Other: { icon: Tag, color: "#8e8e93" },
};

export const PRIORITY_META: Record<TaskPriority, { label: string; rank: number }> = {
  low: { label: "Low", rank: 0 },
  medium: { label: "Medium", rank: 1 },
  high: { label: "High", rank: 2 },
};

export const MAX_TITLE_LENGTH = 120;
export const MAX_TEXT_LENGTH = 5000;
