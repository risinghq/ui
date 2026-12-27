import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Ascii } from "../src/ascii.tsx";
import { Contents } from "../src/contents.tsx";
import { Tabs } from "../src/disclosure.tsx";
import { Badge, Breadcrumbs, PointList, Stat } from "../src/elements.tsx";
import { StreamText, Swap, SwapItem } from "../src/feedback.tsx";
import { Fluid } from "../src/fluid.tsx";
import {
  Marquee,
  NumberRoll,
  NumberTicker,
  PolaroidStack,
  WordReveal,
  WordRotator,
} from "../src/motifs.tsx";
import { NavigationMenu } from "../src/navigation-menu.tsx";
import { Shot } from "../src/shot.tsx";
import { VideoPlayer } from "../src/video-player.tsx";
import { Video, VideoEmbed } from "../src/video.tsx";

test("renders a bare canvas on the server, options kept off the DOM", () => {
  const html = renderToString(() => (
    <Fluid phrase="Hello" wave={0.2} class="hero" aria-label="Fluid" />
  ));
  expect(html).toMatch(
    /^<canvas class="hero" aria-label="Fluid" data-scene="fluid"[^>]*><\/canvas>$/,
  );
});

test("renders the ascii scene without opening its source", () => {
  const html = renderToString(() => (
    <Ascii source="/hand.mp4" cols={30} aria-label="Hand" />
  ));
  expect(html).toMatch(
    /^<canvas aria-label="Hand" data-scene="ascii"[^>]*><\/canvas>$/,
  );
});

test("renders the shot frame around its set, options kept off the DOM", () => {
  const html = renderToString(() => (
    <Shot speed={8} aperture={0} class="hero" aria-label="Shot">
      <p>set</p>
    </Shot>
  ));
  expect(html.replaceAll(/ data-hk="[^"]*"/g, "")).toBe(
    '<div class="hero" aria-label="Shot" data-shot><div data-shot-set><p>set</p></div></div>',
  );
});

test("renders the element markup elements.css keys on", () => {
  const html = renderToString(() => (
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
    </>
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  // A neutral badge carries no data-tone: the CSS styles :not([data-tone]).
  expect(html).toContain('<span data-slot="badge">Draft</span>');
  expect(html).toContain('<span data-slot="badge" data-tone="success">');
  expect(html).not.toContain("stat-delta");
  expect(html).toContain('<a href="/billing">');
  expect(html).toContain('<a href="/invoices" aria-current="page">');
});

test("renders motifs with the hooks the theme and cores read", () => {
  const html = renderToString(() => (
    <>
      <WordRotator words={["fast", "kind"]} />
      <PolaroidStack
        label="Trip"
        photos={[
          { src: "/a.jpg", alt: "A" },
          { src: "/b.jpg", alt: "B", tilt: 2 },
        ]}
      />
    </>
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html).toMatch(/data-slot="rotator-word" data-current[^>]*>fast</);
  expect(html).toMatch(/--tilt: ?-7deg; ?--x: ?0rem; ?--y: ?0rem/);
  expect(html).toMatch(/--tilt: ?2deg; ?--x: ?2\.5rem; ?--y: ?1\.1rem/);
  expect(html).toMatch(/data-slot="polaroid-restack"[^>]*hidden/);
});

test("renders the marquee items twice, the copy hidden and inert", () => {
  const html = renderToString(() => (
    <Marquee label="Customers">
      <a href="/n">Northwind</a>
    </Marquee>
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html).toMatch(/role="group" aria-label="Customers"/);
  expect(html.match(/<a href="\/n">Northwind<\/a>/g)).toHaveLength(2);
  expect(html).toMatch(/data-slot="marquee-group" aria-hidden="true" inert/);
});

test("renders closed navigation panels with their links in the HTML", () => {
  const html = renderToString(() => (
    <NavigationMenu
      label="Main"
      items={[
        { label: "Product", links: [{ label: "Invoices", href: "/invoices" }] },
        { label: "Pricing", href: "/pricing", current: true },
      ]}
    />
  ));
  expect(html).toMatch(/<nav[^>]*aria-label="Main"/);
  expect(html).toMatch(
    /data-slot="navigation-menu-content"[^>]*hidden="until-found"[^>]*><ul><li><a[^>]*href="\/invoices"/,
  );
  expect(html).toMatch(/aria-current="page"[^>]*href="\/pricing"/);
});

test("renders contents with no link marked until the browser measures", () => {
  const html = renderToString(() => (
    <Contents
      items={[
        { href: "#plans", label: "Plans" },
        { href: "#invoices", label: "Invoices", level: 3 },
      ]}
    />
  ));
  expect(html).toMatch(/<nav[^>]*data-slot="contents"/);
  expect(html).toMatch(/data-level="3"[^>]*><a[^>]*href="#invoices"/);
  expect(html).not.toMatch(/aria-current/);
});

test("renders a ticker's final value and a word reveal's words in order", () => {
  const html = renderToString(() => (
    <>
      <NumberTicker value={12400} />
      <WordReveal as="h2" text="Ship it fast" />
    </>
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html).toMatch(/data-slot="ticker-value"[^>]*>12,400</);
  expect(html).toMatch(/<h2[^>]*data-reveal="words rise"/);
  expect(html).toMatch(/data-slot="visually-hidden"[^>]*>Ship it fast</);
  expect(html).toMatch(/style="--i:\s?2;?"[^>]*>fast</);
});

test("renders a roll's value for assistive tech and a column per digit", () => {
  const html = renderToString(() => (
    <NumberRoll
      value={16}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
    />
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html).toMatch(/data-slot="visually-hidden"[^>]*>\$16</);
  expect(html).toMatch(/data-slot="roll-char"[^>]*>\$</);
  expect(html.match(/data-slot="roll-digit"/g)).toHaveLength(2);
  expect(html).toMatch(/style="--digit:\s?6[^"]*"[^>]*>6</);
});

test("renders rotating tabs with their interval", () => {
  const html = renderToString(() => (
    <Tabs
      label="Plans"
      interval={4000}
      items={[
        { value: "a", label: "A", content: "a" },
        { value: "b", label: "B", content: "b" },
      ]}
    />
  ));
  expect(html).toMatch(/--tabs-interval:\s?4000ms/);
});

test("renders steps with their descriptions, always vertical", () => {
  const html = renderToString(() => (
    <Tabs
      variant="steps"
      label="Plans"
      orientation="horizontal"
      items={[
        { value: "a", label: "A", description: "First", content: "a" },
        { value: "b", label: "B", content: "b" },
      ]}
    />
  ));
  expect(html).toContain('data-variant="steps"');
  expect(html).toContain('aria-orientation="vertical"');
  expect(html.match(/data-slot="tabs-tab-description"/g)).toHaveLength(1);
});

test("renders video without fetching it and the embed without its frame", () => {
  const html = renderToString(() => (
    <>
      <Video src="/a.mp4" poster="/a.jpg" />
      <VideoEmbed src="https://v.test/e?id=1" title="Tour" poster="/t.jpg" />
    </>
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html).toMatch(/<video[^>]*preload="none"/);
  expect(html).toMatch(/data-slot="video-toggle"[^>]*aria-pressed="false"/);
  expect(html).toContain('data-src="https://v.test/e?id=1"');
  expect(html).toContain('aria-label="Play Tour"');
  expect(html).not.toContain("<iframe");
});

test("renders a video player on the browser's controls, with a caption box only for captions", () => {
  const html = renderToString(() => (
    <VideoPlayer src="/a.mp4" title="Tour" seconds={65} captions="/a.vtt" />
  ));
  expect(html).toMatch(/<video[^>]*\bcontrols\b/);
  expect(html).toMatch(/<video[^>]*preload="none"/);
  expect(html).not.toMatch(/<video[^>]*autoplay/);
  expect(html).toMatch(/<track[^>]*src="\/a\.vtt"/);
  expect(html).toMatch(/data-slot="video-length"[^>]*>1:05</);
  expect(html).toContain('data-slot="video-caption"');

  const silent = renderToString(() => (
    <VideoPlayer src="/a.mp4" title="Tour" seconds={65} />
  ));
  expect(silent).not.toMatch(/<track|video-caption/);
});

test("renders a swap with only the current item shown", () => {
  const html = renderToString(() => (
    <Swap value="on">
      <SwapItem value="off">Like</SwapItem>
      <SwapItem value="on">Liked</SwapItem>
    </Swap>
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html.match(/data-current/g)).toHaveLength(1);
  expect(html).toMatch(/data-current[^>]*>Liked</);
});

test("renders streaming text as one chunk, busy, with a caret", () => {
  const html = renderToString(() => (
    <StreamText text="Hello there" streaming />
  )).replaceAll(/ data-hk="[^"]*"/g, "");
  expect(html).toMatch(/^<p[^>]*aria-busy="true"/);
  expect(html.match(/data-slot="stream-chunk"/g)).toHaveLength(1);
  expect(html).toContain('data-slot="stream-caret"');
});

test("a point list counts its points and links the title, not the tag", () => {
  const html = renderToString(() => (
    <PointList
      numbered
      columns={3}
      level={4}
      items={[
        { title: "Scout", tag: "new", href: "/scout/", text: "Reads code" },
        { title: "Relay" },
      ]}
    />
  )).replaceAll(/ data-hk="[^"]*"|<!--.*?-->/g, "");
  expect(html).toMatch(/^<ol[^>]*data-columns="3"/);
  expect(html).not.toContain("data-frame");
  expect(html).toMatch(
    /<h4[^>]*><a href="\/scout\/"[^>]*>Scout<\/a> <span data-slot="point-tag">new<\/span><\/h4><p>Reads code<\/p>/,
  );
  expect(html).toMatch(/<li data-slot="point"><h4[^>]*>Relay<\/h4><\/li>/);
});
