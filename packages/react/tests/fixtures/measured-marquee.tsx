import { createRoot } from "react-dom/client";

import { MeasuredMarquee } from "../../src/measured-marquee.tsx";

createRoot(document.querySelector("#root")!).render(
  <MeasuredMarquee label="Customers" speed={100} pauseOnHover={false}>
    <button type="button">One</button>
    <button type="button">Two</button>
  </MeasuredMarquee>,
);
