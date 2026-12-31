import { CallToAction, Hero } from "../../src/blocks.tsx";
import { Card, CardTitle } from "../../src/elements.tsx";
import { Heading } from "../../src/section.tsx";

/** Every part whose heading level is chosen by its owner. */
export function Titled() {
  return (
    <main>
      <Hero title="Sell more" />
      <Heading level={3}>
        How it <em>works</em>
      </Heading>
      <Card>
        <CardTitle level={4}>Orders</CardTitle>
      </Card>
      <CallToAction title="Start today" actions={<a href="#go">Go</a>} />
    </main>
  );
}
