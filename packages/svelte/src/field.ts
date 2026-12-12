// Labelled form fields on @ui-sdk Field, painted by the theme's
// components.css. FormField frames any control; TextField and TextareaField
// frame the native ones.

export { splitFrame, type FrameProps } from "./field/frame.ts";
export { default as FormField } from "./field/FormField.svelte";
export { default as TextField } from "./field/TextField.svelte";
export { default as TextareaField } from "./field/TextareaField.svelte";
