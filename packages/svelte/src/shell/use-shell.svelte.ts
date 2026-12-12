import { startShell } from "@risinghq/ui/theme/shell";

/** Runs the shell's behaviour while the calling component is mounted. */
export function useShell() {
  $effect(() => startShell());
}
