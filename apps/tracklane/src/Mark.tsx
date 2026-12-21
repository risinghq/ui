/** Three lanes of work, staggered as they finish. */
export function Mark(props: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={props.size ?? 22}
      height={props.size ?? 22}
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <g stroke="var(--surface)" stroke-width="2.4" stroke-linecap="round">
        <path d="M6.5 8h11" />
        <path d="M6.5 12h7" />
        <path d="M6.5 16h9" />
      </g>
    </svg>
  );
}
