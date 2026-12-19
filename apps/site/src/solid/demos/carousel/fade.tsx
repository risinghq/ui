import { FadeCarousel } from "@risinghq/ui/solid/fade-carousel";

const SLIDES = [
  { label: "Ana", content: <p>We close the month in a day.</p> },
  { label: "Luis", content: <p>Support answers before lunch.</p> },
  { label: "Mei", content: <p>The audit took one export.</p> },
];

export default function Fade() {
  return <FadeCarousel label="Customers" slides={SLIDES} loop defaultPlaying />;
}
