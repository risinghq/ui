import { FAQ } from "@risinghq/ui/solid/blocks";

/** The membership questions. Astro cannot pass JSX into a Solid island, so
    the page passes strings and this file builds the block. */
export function Questions(props: {
  items: { question: string; answer: string }[];
}) {
  return (
    <FAQ
      class="questions"
      title="Frequently asked questions"
      items={props.items}
    />
  );
}
