import { clock } from "@risinghq/ui/audio";
import { videoPlayer } from "@risinghq/ui/video-player";

import "@risinghq/ui/theme/video-player.css";
import { useCallback, type CSSProperties, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type VideoPlayerProps = {
  src: string;
  /** Names the video for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** The still shown before the first play. */
  poster?: string;
  /** A WebVTT file of what is said. */
  captions?: string;
  /** Starts on its own. Set it only when the reader's click opened the player. */
  autoPlay?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** The icon of a toggle's state; the theme shows the one that applies. */
const Icon = ({
  state,
  children,
}: {
  state?: "off" | "on";
  children: ReactNode;
}) => (
  <svg
    data-icon={state}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Triangle = () => (
  <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />
);

const Speaker = () => <path d="M11 5 6 9H3v6h3l5 4z" />;

/** A spoken video with its captions and controls on the picture. */
export function VideoPlayer({
  src,
  title,
  seconds,
  poster,
  captions,
  autoPlay,
  className,
  style,
}: VideoPlayerProps) {
  const words = useWords();
  const attach = useCallback(
    (el: HTMLDivElement | null) => (el ? videoPlayer(el) : undefined),
    [],
  );
  return (
    <div
      data-slot="video-player"
      className={className}
      style={style}
      ref={attach}
    >
      <video
        controls
        playsInline
        preload="none"
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        aria-label={title}
      >
        {captions && <track kind="captions" src={captions} default />}
      </video>
      <button
        type="button"
        data-slot="video-start"
        aria-label={words.play(title)}
      >
        <Icon>
          <Triangle />
        </Icon>
      </button>
      <span data-slot="video-wait" />
      {captions && <div data-slot="video-caption" aria-hidden="true" />}
      <div data-slot="video-controls">
        <div data-slot="video-rail">
          <input
            type="range"
            data-slot="video-seek"
            min="0"
            max={seconds}
            step="0.1"
            defaultValue="0"
            aria-label={words.seek(title)}
          />
          <span data-slot="video-hover" aria-hidden="true" />
        </div>
        <div data-slot="video-bar">
          <button
            type="button"
            data-slot="video-play"
            aria-pressed="false"
            aria-label={words.play(title)}
          >
            <Icon state="off">
              <Triangle />
            </Icon>
            <Icon state="on">
              <path
                d="M7 5h3v14H7zM14 5h3v14h-3z"
                fill="currentColor"
                stroke="none"
              />
            </Icon>
          </button>
          <button
            type="button"
            data-slot="video-mute"
            aria-pressed="false"
            aria-label={words.mute}
          >
            <Icon state="off">
              <Speaker />
              <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
            </Icon>
            <Icon state="on">
              <Speaker />
              <path d="m16 9 5 6M21 9l-5 6" />
            </Icon>
          </button>
          <input
            type="range"
            data-slot="video-volume"
            min="0"
            max="1"
            step="0.05"
            defaultValue="1"
            aria-label={words.volume}
          />
          <span data-slot="video-clock">
            <span data-slot="video-time">0:00</span>
            {" / "}
            <span data-slot="video-length">{clock(seconds)}</span>
          </span>
          <button
            type="button"
            data-slot="video-speed"
            aria-label={`${words.speed} 1×`}
            data-label={words.speed}
          >
            1×
          </button>
          {captions && (
            <button
              type="button"
              data-slot="video-captions"
              aria-pressed="true"
              aria-label={words.captions}
            >
              <Icon state="off">
                <path d="M3 5h18v14H3zM7 14h4M14 14h3M3 3l18 18" />
              </Icon>
              <Icon state="on">
                <path d="M3 5h18v14H3zM7 14h4M14 14h3" />
              </Icon>
            </button>
          )}
          <button
            type="button"
            data-slot="video-fullscreen"
            aria-pressed="false"
            aria-label={words.fullScreen}
          >
            <Icon state="off">
              <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
            </Icon>
            <Icon state="on">
              <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />
            </Icon>
          </button>
        </div>
      </div>
      <div data-slot="video-problem" role="alert">
        <p>{words.videoFailed}</p>
        <button type="button" data-slot="video-retry">
          {words.retry}
        </button>
      </div>
    </div>
  );
}
