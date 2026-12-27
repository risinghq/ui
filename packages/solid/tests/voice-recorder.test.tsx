import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { VoiceRecorder } from "../src/voice-recorder.tsx";

test("at rest only the microphone is in reach, under the names given", () => {
  const html = renderToString(() => (
    <VoiceRecorder onSend={() => {}} labels={{ record: "Grabar" }} />
  ));
  const button = (name: string) =>
    html.match(new RegExp(`<button[^>]*voice-recorder-${name}[^>]*>`))![0];
  expect(button("main")).toMatch(/aria-label="Grabar"/);
  expect(button("main")).not.toMatch(/ inert/);
  expect(button("cancel")).toMatch(/aria-label="Cancel".* inert/);
  expect(button("end")).toMatch(/ inert/);
});
