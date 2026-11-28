import { useState } from "react";

/**
 * Returns the latest non-null value, and keeps returning it after `value` goes back to null.
 * Dialogs use it so their content doesn't vanish in the middle of the closing animation.
 */
export function useHeldValue<T>(value: T | null): T | null {
  const [held, setHeld] = useState<T | null>(value);
  if (value !== null && value !== held) setHeld(value);
  return value ?? held;
}
