import type { JSX } from "@solidjs/web";

export function Chapter(props: {
  id: string;
  index: string;
  label: string;
  title: string;
  text: string;
  children: JSX.Element;
}) {
  return (
    <section class="chapter" id={props.id}>
      <div class="page">
        <header class="chapter-head">
          <p class="chapter-label">
            {props.index} {props.label}
          </p>
          <div>
            <h2>{props.title}</h2>
            <p>{props.text}</p>
          </div>
        </header>
        {props.children}
      </div>
    </section>
  );
}
