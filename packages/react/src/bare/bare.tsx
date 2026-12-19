import type { ComponentType } from "react";

/** The part marked with data-bare, which keeps the kit's styles off it. The
    type is the part's own, so a generic part stays generic. */
export function bare<T>(part: T): T {
  const Part = part as ComponentType<object>;
  const Bare = (props: object) => <Part data-bare="" {...props} />;
  return Bare as T;
}
