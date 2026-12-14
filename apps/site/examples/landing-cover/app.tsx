import {
  CallToAction,
  Features,
  Hero,
  Testimonials,
} from "@risinghq/ui/solid/blocks";
import {
  Site,
  SiteFooter,
  SiteHeader,
  SiteLogo,
} from "@risinghq/ui/solid/shell";
import { render } from "@solidjs/web";

const link = (label: string, variant?: string, size = "lg") => (
  <a data-slot="button" data-variant={variant} data-size={size} href="#">
    {label}
  </a>
);

// Stand-ins for photographs. A real page puts an <img> or <video> here.
const Photo = (props: { label: string; angle: number }) => (
  <div
    role="img"
    aria-label={props.label}
    style={{
      "aspect-ratio": "4 / 3",
      background: `linear-gradient(${props.angle}deg, var(--accent), color-mix(in oklab, var(--accent) 30%, var(--surface)))`,
      "user-select": "none",
      "pointer-events": "none",
    }}
  />
);

function App() {
  return (
    <Site>
      <SiteHeader
        logo={<SiteLogo href="#">Field</SiteLogo>}
        links={
          <>
            <li>
              <a href="#trips">Trips</a>
            </li>
            <li>
              <a href="#stories">Stories</a>
            </li>
          </>
        }
        actions={link("Book", "primary", "sm")}
      />
      <main>
        <Hero
          layout="cover"
          align="center"
          media={<Photo label="A ridge at first light" angle={160} />}
          eyebrow="Season opens 1 March"
          title="Walk the high country"
          lead="Small groups, local guides and huts booked ahead. You bring the boots."
          actions={
            <>
              {link("See the trips", "primary")}
              {link("How it works")}
            </>
          }
        />
        <Features
          id="trips"
          layout="rows"
          title="Three ways in"
          description="Every trip has a guide, a hut each night and a van at both ends."
          items={[
            {
              title: "The ridge, in four days",
              text: "Our most walked route: long days above the tree line and short descents to warm huts.",
              media: <Photo label="The ridge path" angle={120} />,
            },
            {
              title: "The lakes, in six",
              text: "A slower loop with a rest day by the water. Good for a first multi-day walk.",
              media: <Photo label="A lake below the huts" angle={200} />,
            },
            {
              title: "The traverse, in nine",
              text: "The whole range, end to end. For walkers who have done a hut trip before.",
              media: <Photo label="The far end of the range" angle={60} />,
            },
          ]}
        />
        <Testimonials
          id="stories"
          items={[
            {
              quote:
                "The guide knew every hut keeper by name. I have never eaten so well on a mountain.",
              name: "Marta Iglesias",
              role: "Walked the lakes",
            },
            {
              quote: "I came for the views and stayed for the people.",
              name: "Tom Becker",
              role: "Walked the ridge",
            },
          ]}
        />
        <CallToAction
          title="Places go by the end of January"
          actions={link("Book a trip", "primary")}
        />
      </main>
      <SiteFooter
        brand={<SiteLogo href="#">Field</SiteLogo>}
        bottom="© 2026 Field"
      />
    </Site>
  );
}

render(() => <App />, document.body);
