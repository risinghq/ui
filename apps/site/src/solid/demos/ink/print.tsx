import { Ink } from "@risinghq/ui/solid/ink";

export default function Print() {
  return (
    <Ink label="Working on the triangle">
      <svg
        width="240"
        height="160"
        viewBox="0 0 240 160"
        fill="none"
        stroke="currentColor"
        role="img"
        aria-label="A right triangle with sides 3 and 4"
      >
        <path d="M20 130h180L20 20z M20 116h14v14" />
        <g fill="currentColor" stroke="none">
          <text x="4" y="80">
            3
          </text>
          <text x="104" y="150">
            4
          </text>
        </g>
      </svg>
    </Ink>
  );
}
