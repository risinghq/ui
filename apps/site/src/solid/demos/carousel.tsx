import { Carousel } from "@risinghq/ui/solid/carousel";
import { Card, CardDescription, CardTitle } from "@risinghq/ui/solid/elements";

const PLANS = [
  ["Starter", "One project and a shared inbox."],
  ["Team", "Ten projects, roles and an audit log."],
  ["Business", "Single sign-on and a support line."],
  ["Enterprise", "Your own region and a named engineer."],
] as const;

export function Carousels() {
  return (
    <Carousel
      label="Plans"
      slides={PLANS.map(([name, text]) => ({
        label: name,
        content: (
          <Card>
            <CardTitle>{name}</CardTitle>
            <CardDescription>{text}</CardDescription>
          </Card>
        ),
      }))}
    />
  );
}
