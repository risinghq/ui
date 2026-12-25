// The marks of the services the demo pays for, each filling its tile.

import type { JSX } from "@solidjs/web";

function Tile(props: { fill: string; children: JSX.Element }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{ width: "100%", height: "100%" }}
    >
      <rect width="32" height="32" fill={props.fill} />
      {props.children}
    </svg>
  );
}

export const NotionMark = () => (
  <Tile fill="#fff">
    <path
      d="m7 8.5 14-1.5 4 3.5V24l-14 1.5-4-4z"
      fill="#fff"
      stroke="#111"
      stroke-width="1.8"
      stroke-linejoin="round"
    />
    <path
      d="m7 8.5 4 3.2v13.8l-4-4zM11 11.7l14-1.2-4-3.5-14 1.5z"
      fill="#111"
    />
    <path
      d="M15 21.5v-6.6l6 6.1v-6.8"
      fill="none"
      stroke="#111"
      stroke-width="2"
    />
  </Tile>
);

export const StorageMark = () => (
  <Tile fill="#fff">
    <g fill="none" stroke-width="5.5" stroke-linecap="round">
      <path d="m11 12.5 6.5-4" stroke="#ea4335" />
      <path d="M18 9v14.5" stroke="#4285f4" />
      <path d="M18 9v8" stroke="#34a853" stroke-linecap="butt" />
      <path d="M18 9v2.5" stroke="#fbbc04" />
    </g>
  </Tile>
);

export const SpotifyMark = () => (
  <Tile fill="#111">
    <circle cx="16" cy="16" r="11" fill="#1ed760" />
    <g fill="none" stroke="#111" stroke-linecap="round">
      <path d="M9.6 12.8c4.4-1.3 9.3-.9 13 1.2" stroke-width="2.3" />
      <path d="M10.2 16.7c3.7-1 7.7-.6 10.8 1.2" stroke-width="2" />
      <path d="M10.8 20.3c3-.7 6.2-.4 8.7 1" stroke-width="1.7" />
    </g>
  </Tile>
);

export const FigmaMark = () => (
  <Tile fill="#1e1e1e">
    <g transform="translate(4 3.5) scale(1.55)">
      <path d="M8 .5H5.5a2.5 2.5 0 0 0 0 5H8z" fill="#f24e1e" />
      <path d="M8 .5h2.5a2.5 2.5 0 0 1 0 5H8z" fill="#ff7262" />
      <path d="M8 5.5H5.5a2.5 2.5 0 0 0 0 5H8z" fill="#a259ff" />
      <circle cx="10.5" cy="8" r="2.5" fill="#1abcfe" />
      <path d="M8 10.5H5.5A2.5 2.5 0 1 0 8 13z" fill="#0acf83" />
    </g>
  </Tile>
);

export const DropboxMark = () => (
  <Tile fill="#0061fe">
    <path
      d="m10.5 7 5.5 3.5-5.5 3.5L5 10.5zM21.5 7l5.5 3.5-5.5 3.5-5.5-3.5zM10.5 14l5.5 3.5-5.5 3.5L5 17.5zM21.5 14l5.5 3.5-5.5 3.5-5.5-3.5zM16 18.7l5.5 3.5L16 25.7l-5.5-3.5z"
      fill="#fff"
    />
  </Tile>
);

export const NetflixMark = () => (
  <Tile fill="#111">
    <path d="M10.5 6h4v20l-4 .5zM17.5 6h4v20.5l-4-.5z" fill="#b20710" />
    <path d="M10.5 6h4l7 20.5-4-.5z" fill="#e50914" />
  </Tile>
);
