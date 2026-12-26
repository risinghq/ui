import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { ReplyBar } from "../src/reply-bar.tsx";

const send = () => Promise.resolve();

test("shows its tools before any script runs, and what it opens is inert", () => {
  const html = renderToString(() => (
    <ReplyBar
      label="Write a reply"
      action={send}
      end={<button aria-label="New post" />}
    >
      <button aria-label="Like" />
    </ReplyBar>
  ));
  expect(html).toMatch(
    /<button [^>]*reply-bar-opener[^>]*aria-label="Write a reply"/,
  );
  expect(html).toMatch(/reply-bar-tools.*aria-label="Like"/);
  expect(html).toMatch(/<form [^>]*reply-bar-form"[^>]* inert/);
  expect(html).toMatch(/reply-bar-end.*aria-label="New post"/);
});

test("leaves out the rooms of what it is not given", () => {
  const html = renderToString(() => <ReplyBar label="Reply" action={send} />);
  expect(html).not.toMatch(/reply-bar-(tools|end)/);
});
