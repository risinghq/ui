import { render } from "@solidjs/web";

import { MeasuredMarquee } from "../../src/measured-marquee.tsx";

render(
  () => (
    <MeasuredMarquee label="Customers" speed={100} pauseOnHover={false}>
      <button type="button">One</button>
      <button type="button">Two</button>
    </MeasuredMarquee>
  ),
  document.querySelector("#root")!,
);
