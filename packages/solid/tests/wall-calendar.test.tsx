import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { WallCalendar, type DayMark } from "../src/wall-calendar.tsx";

const marks: DayMark[] = [
  { date: "2026-12-02", label: "Notes, $12", done: true, icon: () => <i /> },
  { date: "2026-12-18", label: "Music, $13", icon: () => <i /> },
];

test("a marked day reads out its marks, and its two buttons take other names", () => {
  const html = renderToString(() => (
    <WallCalendar
      label="Payments"
      defaultMonth="2026-12"
      today="2026-12-17"
      marks={marks}
      labels={{ previous: "Mes anterior", next: "Mes siguiente" }}
    />
  ));
  expect(html).toContain('aria-label="Payments"');
  expect(html).toContain("Wednesday, December 2, 2026, Notes, $12");
  expect(html).toContain("Friday, December 18, 2026, Music, $13");
  expect(html).toContain('aria-label="Mes anterior"');
  expect(html).toContain('aria-label="Mes siguiente"');
  expect(html.match(/data-slot="wall-calendar-mark"/g)).toHaveLength(2);
});
