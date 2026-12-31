// A button that records a voice note, plays it back and hands it over. The
// theme's voice-recorder.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="voice-recorder-cancel"]  a button, inert at rest
//   [data-slot="voice-recorder-end"]     a button, inert at rest: done, then send
//   [data-slot="voice-recorder-main"]    the button that records, stops, plays
//     [data-slot="voice-recorder-bar"]     one for each bar of the level
//     [data-slot="letters"]                the note's length, by letters.ts
//   [data-slot="voice-recorder-status"]  a live region, written here
// The root carries data-state: "asking" while the browser asks for the
// microphone, then "recording", "recorded" or "playing", and none at rest.
// data-note and data-playing say what the buttons last showed, so it does not
// change while they leave. --spent goes from 0 to 1 at the limit, and each
// bar's --level from 0 to 1.

import { clock } from "./audio.ts";
import { letters } from "./letters.ts";

export type VoiceNote = {
  /** The sound, in the format the browser records. */
  blob: Blob;
  seconds: number;
};

export type VoiceRecorderLabels = {
  record: string;
  /** Ends the recording, or the playing. */
  stop: string;
  play: string;
  cancel: string;
  done: string;
  send: string;
  /** The rest are read out as they happen. */
  recording: string;
  sent: string;
  failed: string;
};

export type VoiceRecorderWork = {
  onSend: (note: VoiceNote) => void;
  /** Runs when there is no microphone, or no leave to use it. */
  onError?: (error: unknown) => void;
  /** Where the sound comes from. */
  source: () => Promise<MediaStream>;
  /** The longest note, in seconds. */
  limit: number;
  labels: VoiceRecorderLabels;
};

export const VOICE_RECORDER_LABELS: VoiceRecorderLabels = {
  record: "Record a voice note",
  stop: "Stop",
  play: "Play",
  cancel: "Cancel",
  done: "Done",
  send: "Send",
  recording: "Recording",
  sent: "Sent",
  failed: "The microphone is not available",
};

export const microphone = async (): Promise<MediaStream> =>
  navigator.mediaDevices.getUserMedia({ audio: true });

const TICK_MS = 100;

// What a bar shows: nothing at the quiet end, all of it at the loud end.
const QUIET_DB = -50;
const LOUD_DB = -14;

/** How loud each of `count` slices of the sound is, from 0 to 1. */
export function loudness(samples: Float32Array, count: number): number[] {
  const length = Math.floor(samples.length / count);
  return Array.from({ length: count }, (_, i) => {
    const slice = samples.subarray(i * length, (i + 1) * length);
    const power = slice.reduce((sum, one) => sum + one * one, 0) / length;
    const level = (10 * Math.log10(power) - QUIET_DB) / (LOUD_DB - QUIET_DB);
    return Math.min(Math.max(level, 0), 1);
  });
}

/** A length as the button shows it: "03s", and "1:05" from a minute. */
export function noteLength(seconds: number): string {
  if (seconds >= 60) return clock(seconds);
  return `${String(Math.max(0, Math.floor(seconds))).padStart(2, "0")}s`;
}

type Recording = {
  levels: (count: number) => number[];
  /** Ends it and lets the microphone go. */
  stop: () => void;
  /** The sound, once it has ended for any reason. */
  sound: Promise<Blob>;
};

async function startRecording(
  source: () => Promise<MediaStream>,
): Promise<Recording> {
  // Made before the wait: a browser lets sound start only from a press.
  const context = new AudioContext();
  const meter = context.createAnalyser();
  meter.fftSize = 4096;
  const samples = new Float32Array(meter.fftSize);
  const pieces: Blob[] = [];
  let stream: MediaStream | undefined;

  const letGo = () => {
    for (const track of stream?.getTracks() ?? []) track.stop();
    if (context.state !== "closed") void context.close();
  };

  try {
    stream = await source();
    context.createMediaStreamSource(stream).connect(meter);
    const recorder = new MediaRecorder(stream);
    recorder.addEventListener("dataavailable", ({ data }) => pieces.push(data));
    const sound = new Promise<Blob>((resolve) =>
      recorder.addEventListener("stop", () =>
        resolve(new Blob(pieces, { type: recorder.mimeType })),
      ),
    );
    recorder.start();

    return {
      sound,
      levels(count) {
        meter.getFloatTimeDomainData(samples);
        return loudness(samples, count);
      },
      stop() {
        if (recorder.state !== "inactive") recorder.stop();
        letGo();
      },
    };
  } catch (error) {
    letGo();
    throw error;
  }
}

/**
 * Starts the recorder in `root`. `read` returns the work as it is now. Returns
 * the teardown, which lets the microphone go.
 */
export function voiceRecorder(
  root: HTMLElement,
  read: () => VoiceRecorderWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="voice-recorder-${name}"]`)!;
  const main = slot("main");
  const cancel = slot("cancel");
  const end = slot("end");
  const status = slot("status");
  const bars = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="voice-recorder-bar"]'),
  ];
  const length = letters(root.querySelector('[data-slot="letters"]')!);
  const player = new Audio();
  const listening = new AbortController();
  const { signal } = listening;

  let recording: Recording | undefined;
  let note: { sound: Promise<Blob>; seconds: number } | undefined;
  let startedAt = 0;
  let ticking: ReturnType<typeof setInterval> | undefined;
  // Counts the turns, so an answer that comes after its turn is dropped.
  let turn = 0;

  const state = () => root.dataset.state;

  // The note's length counts up to whole seconds, and the playing down.
  const wholeSeconds = () => Math.ceil(note?.seconds ?? 0);

  function show(next: string | undefined) {
    const { labels } = read();
    const isOpen = next !== undefined && next !== "asking";
    if (next) root.dataset.state = next;
    else delete root.dataset.state;

    const names: Record<string, string> = {
      recording: labels.stop,
      recorded: `${labels.play} ${noteLength(wholeSeconds())}`,
      playing: labels.stop,
    };
    main.setAttribute("aria-label", names[next ?? ""] ?? labels.record);
    main.setAttribute("aria-busy", String(next === "asking"));
    if (isOpen)
      end.setAttribute(
        "aria-label",
        next === "recording" ? labels.done : labels.send,
      );

    // A button that turns inert would drop the focus.
    const hasFocus = root.contains(document.activeElement);
    if (hasFocus && !isOpen) main.focus({ preventScroll: true });
    cancel.inert = !isOpen;
    end.inert = !isOpen;
  }

  function rest() {
    turn++;
    clearInterval(ticking);
    recording?.stop();
    recording = undefined;
    player.pause();
    URL.revokeObjectURL(player.src);
    player.removeAttribute("src");
    note = undefined;
    status.textContent = "";
    show(undefined);
  }

  function listen() {
    const spent = (performance.now() - startedAt) / 1000 / read().limit;
    root.style.setProperty("--spent", String(Math.min(spent, 1)));
    const levels = recording!.levels(bars.length);
    bars.forEach((bar, i) =>
      bar.style.setProperty("--level", levels[i]!.toFixed(3)),
    );
    if (spent >= 1) finish();
  }

  async function record() {
    const mine = ++turn;
    const { source, onError, labels } = read();
    status.textContent = "";
    show("asking");

    try {
      const started = await startRecording(source);
      if (mine !== turn) return started.stop();
      recording = started;
    } catch (error) {
      if (mine !== turn) return;
      show(undefined);
      status.textContent = labels.failed;
      if (onError) onError(error);
      else reportError(error);
      return;
    }

    startedAt = performance.now();
    root.removeAttribute("data-note");
    root.removeAttribute("data-playing");
    root.style.setProperty("--spent", "0");
    show("recording");
    status.textContent = labels.recording;
    ticking = setInterval(listen, TICK_MS);

    // A microphone that is unplugged ends the recording by itself.
    void recording.sound.then(() => mine === turn && finish());
  }

  function finish() {
    if (state() !== "recording" || !recording) return;
    clearInterval(ticking);
    const seconds = (performance.now() - startedAt) / 1000;
    note = { sound: recording.sound, seconds };
    recording.stop();
    recording = undefined;
    length.write(noteLength(wholeSeconds()));
    root.setAttribute("data-note", "");
    show("recorded");
    status.textContent = noteLength(wholeSeconds());
  }

  function stopPlaying() {
    if (state() !== "playing") return;
    clearInterval(ticking);
    player.pause();
    // The theme turns the roll round without data-playing, so that goes first.
    root.removeAttribute("data-playing");
    length.set(noteLength(wholeSeconds()));
    show("recorded");
  }

  async function play() {
    const mine = turn;
    root.setAttribute("data-playing", "");
    show("playing");

    try {
      const sound = await note!.sound;
      if (mine !== turn || state() !== "playing") return;
      player.src ||= URL.createObjectURL(sound);
      player.currentTime = 0;
      await player.play();
      if (mine !== turn || state() !== "playing") return player.pause();
      clearInterval(ticking);
      ticking = setInterval(() => {
        const left = wholeSeconds() - Math.floor(player.currentTime);
        length.set(noteLength(left));
      }, TICK_MS);
    } catch (error) {
      if (mine !== turn) return;
      stopPlaying();
      read().onError?.(error);
    }
  }

  async function send() {
    const { onSend, labels } = read();
    const { sound, seconds } = note!;
    rest();
    status.textContent = labels.sent;
    onSend({ blob: await sound, seconds });
  }

  main.addEventListener(
    "click",
    (event) => {
      // The second press of a double click does not end what the first began.
      if (event.detail > 1) return;
      if (!state()) void record();
      else if (state() === "recording") finish();
      else if (state() === "recorded") void play();
      else if (state() === "playing") stopPlaying();
    },
    { signal },
  );
  end.addEventListener(
    "click",
    (event) => {
      if (event.detail > 1) return;
      if (state() === "recording") finish();
      else if (note) void send();
    },
    { signal },
  );
  cancel.addEventListener("click", rest, { signal });
  player.addEventListener("ended", stopPlaying, { signal });
  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !state()) return;
      event.preventDefault();
      event.stopPropagation();
      rest();
    },
    { signal },
  );

  return () => {
    listening.abort();
    rest();
  };
}
