<!-- @component A tennis court from above, its net across the title. -->
<svg
  viewBox="0 0 390 838"
  preserveAspectRatio="xMidYMin slice"
  aria-hidden="true"
>
  <defs>
    <linearGradient id="grass" x2="0" y2="1">
      <stop offset="0" stop-color="#1a4734" />
      <stop offset="0.12" stop-color="#255642" />
      <stop offset="0.28" stop-color="#337357" />
      <stop offset="0.5" stop-color="#387a5a" />
    </linearGradient>
    <pattern id="mown" width="390" height="56" patternUnits="userSpaceOnUse">
      <rect width="390" height="28" fill="#fff" opacity="0.025" />
    </pattern>
  </defs>
  <rect width="390" height="838" fill="url(#grass)" />
  <rect width="390" height="838" fill="url(#mown)" />

  <g fill="none" stroke="#92b5a2" stroke-width="1.8">
    <path d="M89 57.5h211M54 53v69M89 53v69M195 57.5V122M300 53v69M336 53v69" />
    <path d="M54 201v637M89 201v637M195 201v637M300 201v637M336 201v637" />
  </g>

  <path d="M27 219h338l20 20H54z" fill="#1c4b38" opacity="0.6" />
  <path d="M27 217h338" stroke="#a9c8b7" stroke-width="4" />
</svg>

<style>
  svg {
    position: absolute;
    inset: 0;
    z-index: -1;
    inline-size: 100%;
    block-size: 100%;
  }
</style>
