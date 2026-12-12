export type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

/** A neutral tone carries no attribute: the CSS styles :not([data-tone]). */
export const tone = (t?: Tone) => (t === "neutral" ? undefined : t);
