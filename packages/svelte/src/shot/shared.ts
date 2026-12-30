// Written by scripts/svelte-from-solid.ts from packages/solid/src/shot.tsx. Change that file and run `bun run svelte`.
import { type ShotOptions, shot } from "@risinghq/ui/shot";
import type { HTMLAttributes } from "svelte/elements";

import type { Without, Content } from "../content.ts";

export type ShotProps = Partial<ShotOptions> &
  Without<HTMLAttributes<HTMLDivElement>, keyof ShotOptions | "ref"> & {
    children?: Content;
  };

export const keys = Object.keys(shot.defaults) as (keyof ShotOptions)[];
