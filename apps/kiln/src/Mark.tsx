/** A flame in a rounded square: the kiln's fire. */
export function Mark(props: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={props.size ?? 22}
      height={props.size ?? 22}
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="6" fill="var(--heat)" />
      <path
        fill="#fff"
        d="M12.4 4.5c.4 2.3-.6 3.6-1.7 4.9-1 1.2-2.2 2.5-2.2 4.6a3.5 3.5 0 0 0 7 .3c.1-1-.3-1.9-.8-2.6.9.2 1.6 1 1.8 1.7.6-2.9-.9-6.6-4.1-8.9Z"
      />
    </svg>
  );
}
