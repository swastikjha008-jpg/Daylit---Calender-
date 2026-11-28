export type ThemePreference = "light" | "dark" | "system";

export interface Preferences {
  theme: ThemePreference;
  soundEnabled: boolean;
  /** 0 to 1 */
  volume: number;
  celebrationAutoplay: boolean;
  /** 0 = Sunday, 1 = Monday */
  weekStart: 0 | 1;
  hour12: boolean;
  showSeconds: boolean;
  showCompletedTasks: boolean;
}
