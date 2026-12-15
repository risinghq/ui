import { embed, video } from "@risinghq/ui/video";

import "@risinghq/ui/theme/media.css";
import { useCallback, type CSSProperties } from "react";

const Play = () => (
  <svg
    data-icon="play"
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M5 3.5v9l7.5-4.5z" />
  </svg>
);

const Pause = () => (
  <svg
    data-icon="pause"
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />
  </svg>
);

export type VideoProps = {
  src: string;
  /** The still shown before the clip loads and while it is held. */
  poster?: string;
  /** The toggle's name. Defaults to "Pause video". */
  label?: string;
  /** Renders the pause button. Defaults to true. */
  toggle?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * A muted, decorative loop. It plays only while on screen, and holds on its
 * poster under reduced motion or save-data until the reader presses play.
 */
export function Video({
  src,
  poster,
  label,
  toggle = true,
  className,
  style,
}: VideoProps) {
  const attach = useCallback(
    (el: HTMLDivElement | null) => (el ? video(el) : undefined),
    [],
  );
  return (
    <div data-slot="video" className={className} style={style} ref={attach}>
      <video
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      />
      {toggle && (
        <button
          type="button"
          data-slot="video-toggle"
          aria-label={label ?? "Pause video"}
          aria-pressed="false"
        >
          <Pause />
          <Play />
        </button>
      )}
    </div>
  );
}

export type VideoEmbedProps = {
  /** The player's embed URL, such as https://www.youtube-nocookie.com/embed/ID. */
  src: string;
  /** Names the play button and the player frame. */
  title: string;
  poster: string;
  className?: string;
  style?: CSSProperties;
};

/** A poster and a play button that load the third-party player on click. */
export function VideoEmbed({
  src,
  title,
  poster,
  className,
  style,
}: VideoEmbedProps) {
  const attach = useCallback(
    (el: HTMLDivElement | null) => (el ? embed(el) : undefined),
    [],
  );
  return (
    // embed() reads src once, so a new source remounts the facade.
    <div
      key={src}
      data-slot="video-embed"
      data-src={src}
      data-title={title}
      className={className}
      style={style}
      ref={attach}
    >
      <img src={poster} alt="" loading="lazy" decoding="async" />
      <button
        type="button"
        data-slot="video-embed-play"
        aria-label={`Play ${title}`}
      >
        <Play />
      </button>
    </div>
  );
}
