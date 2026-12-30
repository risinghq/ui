import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

import { Accordion } from "../src/accordion.tsx";
import * as bare from "../src/bare/accordion.tsx";
import * as bareCarousel from "../src/bare/carousel.tsx";
import * as bareFade from "../src/bare/fade-carousel.tsx";
import * as bareNav from "../src/bare/navigation-menu.tsx";
import * as bareVideo from "../src/bare/video.tsx";
import { Button, LinkButton, TextButton } from "../src/button.tsx";
import { Carousel } from "../src/carousel.tsx";
import { DataTable } from "../src/data-table.tsx";
import { DocsPage } from "../src/docs.tsx";
import { Badge, Breadcrumbs, PointList, Stat } from "../src/elements.tsx";
import { TextField } from "../src/field.tsx";
import { NavigationMenu } from "../src/navigation-menu.tsx";
import { OtpField } from "../src/otp-field.tsx";
import { Dialog } from "../src/overlay.tsx";
import { Pagination } from "../src/pagination.tsx";

type Row = { id: string; amount: number };
const ROWS: Row[] = Array.from({ length: 12 }, (_, i) => ({
  id: `INV-${i + 1}`,
  amount: (i * 7) % 12,
}));

test("a secondary, medium button carries no variant or size attribute", () => {
  const out = renderToString(
    <>
      <Button variant="secondary">Cancel</Button>
      <Button variant="primary" size="sm">
        Save
      </Button>
    </>,
  );
  expect(out).not.toMatch(/data-variant="secondary"|data-size="md"/);
  expect(out).toMatch(
    /data-variant="primary"[^>]*data-size="sm"|data-size="sm"[^>]*data-variant="primary"/,
  );
});

test("a text button is a button without the look of one", () => {
  const out = renderToString(<TextButton>Resend</TextButton>);
  expect(out).toContain("data-bare");
  expect(out).toContain('data-variant="text"');
});

test("a link button is disabled only while it has no target", () => {
  expect(renderToString(<LinkButton>Next</LinkButton>)).toContain(
    'aria-disabled="true"',
  );
  expect(
    renderToString(<LinkButton href="/next">Next</LinkButton>),
  ).not.toContain("aria-disabled");
});

test("a carousel takes arrow content and can drop its dots", () => {
  const slides = [
    { label: "One", content: "1" },
    { label: "Two", content: "2" },
  ];
  const plain = renderToString(<Carousel label="Quotes" slides={slides} />);
  expect(plain.match(/data-slot="carousel-indicator"/g)).toHaveLength(2);

  const out = renderToString(
    <Carousel
      label="Quotes"
      slides={slides}
      indicators={false}
      next={<svg data-arrow="next" />}
    />,
  );
  expect(out).not.toContain('data-slot="carousel-indicator');
  expect(out).toMatch(
    /data-slot="carousel-next"[^>]*>\s*<svg data-arrow="next"/,
  );
});

test("renders the element markup elements.css keys on", () => {
  const out = renderToString(
    <>
      <Badge tone="neutral">Draft</Badge>
      <Badge tone="success">Paid</Badge>
      <Stat label="Revenue" value="$10" />
      <Breadcrumbs
        items={[
          { label: "Billing", href: "/billing" },
          { label: "Invoices", href: "/invoices" },
        ]}
      />
    </>,
  );
  // A neutral badge carries no data-tone: the CSS styles :not([data-tone]).
  expect(out).toContain('<span data-slot="badge">Draft</span>');
  expect(out).toContain('<span data-slot="badge" data-tone="success">');
  expect(out).not.toContain("stat-delta");
  expect(out).toContain('<a href="/billing">');
  expect(out).toContain('<a href="/invoices" aria-current="page">');
});

test("a field with an error shows it and marks the field invalid", () => {
  const out = renderToString(
    <TextField label="Email" name="email" error="Enter an email" />,
  );
  expect(out).toContain("Email");
  expect(out).toContain("Enter an email");
  expect(out).toMatch(/data-invalid/);
});

test("the data table sorts every row, then shows the first page", () => {
  const out = renderToString(
    <DataTable
      rows={ROWS}
      label="Invoices"
      rowKey={(row) => row.id}
      pageSize={5}
      defaultSort={{ key: "amount", dir: "descending" }}
      columns={[
        { key: "id", header: "Invoice" },
        { key: "amount", header: "Amount", sort: true, align: "end" },
      ]}
    />,
  );
  const amounts = [...out.matchAll(/<td data-align="end">(\d+)<\/td>/g)].map(
    (m) => Number(m[1]),
  );
  expect(amounts).toEqual([11, 10, 9, 8, 7]);
  expect(out).toContain("1–5 of 12");
  expect(out).toContain('aria-sort="descending"');
  expect(out).toContain('data-slot="pagination"');
});

test("a row that opens has one link, in its first cell", () => {
  const out = renderToString(
    <DataTable
      rows={ROWS.slice(0, 2)}
      label="Invoices"
      rowKey={(row) => row.id}
      rowHref={(row) => `/invoices/${row.id}`}
      columns={[
        { key: "id", header: "Invoice" },
        { key: "amount", header: "Amount" },
      ]}
    />,
  );
  const links = [...out.matchAll(/<td><a [^>]*href="([^"]+)"/g)];
  expect(links.map((m) => m[1])).toEqual(
    ROWS.slice(0, 2).map((row) => `/invoices/${row.id}`),
  );
});

test("the data table shows its empty line when no row is left", () => {
  const out = renderToString(
    <DataTable
      rows={[] as Row[]}
      label="Invoices"
      rowKey={(row) => row.id}
      columns={[{ key: "id", header: "Invoice" }]}
      empty={() => "No invoices yet."}
    />,
  );
  expect(out).toContain('data-slot="table-empty"');
  expect(out).toContain("No invoices yet.");
  expect(out).toContain("0 invoices");
  expect(out).not.toContain('data-slot="pagination"');
});

test("the code field splits its slots into groups of three", () => {
  const out = renderToString(<OtpField label="Code" length={6} />);
  expect(out.match(/data-slot="otp-input-slot"/g)).toHaveLength(6);
  expect(out.match(/data-slot="otp-input-separator"/g)).toHaveLength(1);
});

test("pagination collapses a long range around the current page", () => {
  const out = renderToString(<Pagination pageCount={20} defaultPage={10} />);
  expect(out).toContain('aria-label="Pages"');
  expect(out.match(/data-slot="pagination-ellipsis"/g)).toHaveLength(2);
  expect(out).toContain(">10<");
  expect(out).not.toContain(">15<");
});

test("a closed dialog renders only its trigger", () => {
  const out = renderToString(
    <Dialog trigger="Delete" variant="danger" title="Delete the invoice?" />,
  );
  expect(out).toContain('data-variant="danger"');
  expect(out).toContain("Delete");
  expect(out).not.toContain("Delete the invoice?");
});

test("a docs page shows its contents column from two headings", () => {
  const page = (headings: { depth: number; slug: string; text: string }[]) =>
    renderToString(
      <DocsPage group="Start" title="Install" headings={headings}>
        <p>Body</p>
      </DocsPage>,
    );
  const one = [{ depth: 2, slug: "a", text: "A" }];
  expect(page(one)).not.toContain("ui-doc-toc");
  const two = [...one, { depth: 3, slug: "b", text: "B" }];
  expect(page(two)).toContain('<li data-level="3"><a href="#b">B</a></li>');
});

const FAQ = [{ value: "a", title: "Question", content: "Answer" }];

test("an accordion draws the chevron unless it is given an icon", () => {
  const plain = renderToString(<Accordion items={FAQ} />);
  expect(plain).not.toMatch(/data-icon|accordion-icon|data-bare/);

  const none = renderToString(<Accordion items={FAQ} icon={false} />);
  expect(none).toContain('data-icon="none"');
  expect(none).not.toContain("accordion-icon");

  const own = renderToString(<Accordion items={FAQ} icon={<b>+</b>} />);
  expect(own).toMatch(
    /data-slot="accordion-icon"[^>]*>(<!--.*?-->)*<b[^>]*>\+<\/b>/,
  );
});

test("an accordion of cards marks its root and draws what leads a title", () => {
  const ruled = renderToString(<Accordion variant="ruled" items={FAQ} />);
  expect(ruled).not.toMatch(/data-variant|accordion-leading/);

  const cards = renderToString(
    <Accordion variant="cards" items={[{ ...FAQ[0], leading: <b>i</b> }]} />,
  );
  expect(cards).toMatch(
    /data-slot="accordion"[^>]*data-variant="cards"|data-variant="cards"[^>]*data-slot="accordion"/,
  );
  expect(cards).toMatch(
    /data-slot="accordion-leading"[^>]*>(<!--.*?-->)*<b[^>]*>i<\/b>/,
  );
});

test("every bare accordion part is marked and keeps its slot", () => {
  const out = renderToString(
    <bare.AccordionRoot defaultValue={["a"]}>
      <bare.AccordionItem value="a">
        <bare.AccordionHeader>
          <bare.AccordionTrigger>Question</bare.AccordionTrigger>
        </bare.AccordionHeader>
        <bare.AccordionPanel>Answer</bare.AccordionPanel>
      </bare.AccordionItem>
    </bare.AccordionRoot>,
  );
  const tags = out.match(/<[^>]*data-slot="accordion[^>]*>/g) ?? [];
  expect(tags).toHaveLength(5);
  for (const tag of tags) expect(tag).toContain("data-bare");
});

const PRODUCT = {
  label: "Product",
  links: [
    {
      label: "Invoices",
      href: "/invoices",
      description: "Bill",
      icon: <b>i</b>,
    },
  ],
};

test("a navigation menu draws the icons it is given and one chevron by default", () => {
  const icons = (out: string) =>
    out.match(/data-slot="navigation-menu-icon"/g) ?? [];
  const plain = renderToString(
    <NavigationMenu label="Main" items={[PRODUCT]} />,
  );
  expect(icons(plain)).toHaveLength(2);
  expect(plain).toMatch(
    /<b[^>]*>i<\/b><\/span>(<!--.*?-->)*<span[^>]*>Invoices<\/span>.*data-slot="navigation-menu-description"[^>]*>Bill/,
  );

  const none = renderToString(
    <NavigationMenu label="Main" items={[PRODUCT]} icon={false} />,
  );
  expect(icons(none)).toHaveLength(1);
  expect(none).not.toContain("<svg");
});

test("a panel's groups are lists named by their labels", () => {
  const groups = ["Teams", "Industries"].map((label) => ({
    label,
    links: [{ label: `${label} link`, href: `/${label}` }],
  }));
  const out = renderToString(
    <NavigationMenu items={[{ label: "Solutions", groups }]} />,
  );
  for (const { label } of groups) {
    const id = out.match(new RegExp(`id="([^"]+)"[^>]*>${label}<`))?.[1];
    expect(id).toBeTruthy();
    const list = out.split(`aria-labelledby="${id}"`)[1]?.split("</ul>")[0];
    expect(list).toContain(`href="/${label}"`);
  }
});

test("a navigation menu is a landmark only when it has a label", () => {
  const named = renderToString(
    <NavigationMenu label="Main" items={[PRODUCT]} />,
  );
  expect(named).toMatch(/^<nav[^>]*aria-label="Main"/);
  const plain = renderToString(<NavigationMenu items={[PRODUCT]} />);
  expect(plain).toMatch(/^<div[^>]*data-slot="navigation-menu"/);
  expect(plain).not.toContain("<nav");
});

test("every bare carousel part is marked and keeps its slot", () => {
  const out = renderToString(
    <bareCarousel.CarouselRoot aria-label="Quotes">
      <bareCarousel.CarouselViewport>
        <bareCarousel.CarouselContent>
          <bareCarousel.CarouselItem>A</bareCarousel.CarouselItem>
        </bareCarousel.CarouselContent>
      </bareCarousel.CarouselViewport>
      <bareCarousel.CarouselPrevious aria-label="Previous" />
      <bareCarousel.CarouselNext aria-label="Next" />
      <bareCarousel.CarouselPlayToggle aria-label="Play" />
      <bareCarousel.CarouselIndicatorGroup>
        <bareCarousel.CarouselIndicator page={1} aria-label="Slide 1" />
      </bareCarousel.CarouselIndicatorGroup>
    </bareCarousel.CarouselRoot>,
  );
  const tags = out.match(/<[^>]*data-slot="carousel[^>]*>/g) ?? [];
  expect(tags).toHaveLength(9);
  for (const tag of tags) expect(tag).toContain("data-bare");
});

test("every bare fade carousel part is marked and keeps its slot", () => {
  const out = renderToString(
    <bareFade.FadeCarouselRoot count={2} aria-label="Quotes">
      <bareFade.FadeCarouselSlides>
        <bareFade.FadeCarouselItem page={1}>A</bareFade.FadeCarouselItem>
      </bareFade.FadeCarouselSlides>
      <bareFade.FadeCarouselPrevious aria-label="Previous" />
      <bareFade.FadeCarouselNext aria-label="Next" />
      <bareFade.FadeCarouselPlayToggle aria-label="Play" />
      <bareFade.FadeCarouselIndicatorGroup>
        <bareFade.FadeCarouselIndicator page={1} aria-label="Slide 1" />
      </bareFade.FadeCarouselIndicatorGroup>
    </bareFade.FadeCarouselRoot>,
  );
  const tags = out.match(/<[^>]*data-slot="carousel[^>]*>/g) ?? [];
  expect(tags).toHaveLength(8);
  for (const tag of tags) expect(tag).toContain("data-bare");
});

test("every bare video part is marked, and the clip preloads nothing", () => {
  const out = renderToString(
    <bareVideo.VideoRoot>
      <bareVideo.VideoClip src="/a.mp4" />
      <bareVideo.VideoToggle aria-label="Pause" />
    </bareVideo.VideoRoot>,
  );
  const tags = out.match(/<(?:div|video|button)[^>]*>/g) ?? [];
  expect(tags).toHaveLength(3);
  for (const tag of tags) expect(tag).toContain("data-bare");
  expect(tags[1]).toContain('preload="none"');
});

test("every bare navigation part is marked and keeps its slot", () => {
  const out = renderToString(
    <bareNav.NavigationMenuRoot>
      <bareNav.NavigationMenuList>
        <bareNav.NavigationMenuItem>
          <bareNav.NavigationMenuTrigger>Product</bareNav.NavigationMenuTrigger>
          <bareNav.NavigationMenuContent hiddenUntilFound>
            <bareNav.NavigationMenuLink href="/a">A</bareNav.NavigationMenuLink>
          </bareNav.NavigationMenuContent>
        </bareNav.NavigationMenuItem>
      </bareNav.NavigationMenuList>
    </bareNav.NavigationMenuRoot>,
  );
  const tags = out.match(/<[^>]*data-slot="navigation-menu[^>]*>/g) ?? [];
  expect(tags).toHaveLength(6);
  for (const tag of tags) expect(tag).toContain("data-bare");
});

test("a point list counts its points and links the title, not the tag", () => {
  const html = renderToString(
    <PointList
      numbered
      columns={3}
      level={4}
      items={[
        { title: "Scout", tag: "new", href: "/scout/", text: "Reads code" },
        { title: "Relay" },
      ]}
    />,
  );
  expect(html).toMatch(/^<ol[^>]*data-columns="3"/);
  expect(html).not.toContain("data-frame");
  expect(html).toMatch(
    /<h4[^>]*><a href="\/scout\/"[^>]*>Scout<\/a> <span data-slot="point-tag">new<\/span><\/h4><p>Reads code<\/p>/,
  );
  expect(html).toMatch(/<li data-slot="point"><h4[^>]*>Relay<\/h4><\/li>/);
});
