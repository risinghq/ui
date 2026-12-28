import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { main } from "../src/commands.ts";

async function run(...argv: string[]) {
  const lines: string[] = [];
  const code = await main(argv, (line) => lines.push(line));
  return { code, lines };
}

function page(body: string) {
  return `<!doctype html><style>body{margin:0;background:#fff}i{position:absolute;width:1px;height:1px;background:#000}</style>${body}`;
}

async function serve(pages: Record<string, string>): Promise<Server> {
  const server = createServer((request, response) => {
    const body = pages[request.url ?? ""];
    response.writeHead(body ? 200 : 404, { "content-type": "text/html" });
    response.end(body ?? "");
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return server;
}

const url = (server: Server) =>
  `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

// These tests mostly wait for pages to settle, so they run at the same time.
describe.concurrent("ui diff", () => {
  let before: Server;
  let after: Server;
  beforeAll(async () => {
    before = await serve({ "/same": page(""), "/dot": page("") });
    after = await serve({
      "/same": page(""),
      "/dot": page('<i style="left:9px;top:9px"></i>'),
    });
  });
  afterAll(() => {
    before.close();
    after.close();
  });

  it("passes identical pages and counts each differing pixel", async () => {
    const out = mkdtempSync(join(tmpdir(), "ui-diff-"));
    const { code, lines } = await run(
      "diff",
      url(before),
      url(after),
      "/same",
      "/dot",
      "--out",
      out,
    );
    expect(code).toBe(1);
    expect(lines.filter((line) => line.startsWith("/same"))).toEqual([
      "/same desk light: 0 px",
      "/same phone light: 0 px",
      "/same desk dark: 0 px",
      "/same phone dark: 0 px",
    ]);
    expect(
      lines
        .filter((line) => line.startsWith("/dot"))
        .every((l) => l.endsWith(": 1 px")),
    ).toBe(true);
    expect(existsSync(join(out, "dot-desk-light-diff.png"))).toBe(true);
    expect(existsSync(join(out, "same-desk-light-diff.png"))).toBe(false);
  }, 60_000);

  it("fails a page that does not load", async () => {
    const { code, lines } = await run(
      "diff",
      url(before),
      url(after),
      "/missing",
    );
    expect(code).toBe(2);
    expect(lines[0]).toMatch(/\/missing answered 404/);
  }, 60_000);
});

describe.concurrent("ui look", () => {
  const FONT = `<style>@font-face{font-family:Own;src:local("DejaVu Sans"),local("Arial"),local("Liberation Sans")}body{font:16px Own;color:#111}</style>`;

  function built(body: string) {
    const root = mkdtempSync(join(tmpdir(), "ui-look-"));
    const file = join(root, "index.html");
    writeFileSync(file, `<!doctype html>${FONT}${body}`);
    return { file, out: join(root, "pictures") };
  }

  it("names what a person would have to fix, on the screen it shows on", async () => {
    const { file, out } = built(`
      <p style="color:#bbb">Pale words</p>
      <p style="color:#bbb">·</p>
      <button disabled style="font:inherit;color:#bbb;background:#fff">Pale while off</button>
      <div style="position:absolute;top:500px;background:#fff;color:#bbb">Pale card</div>
      <div style="position:absolute;top:540px;width:300px;height:40px;background:#fff"></div>
      <div style="position:absolute;top:550px;color:#bbb">Pale on a sibling</div>
      <svg style="position:absolute;top:590px;pointer-events:none" width="300" height="40"></svg>
      <div style="position:absolute;top:600px;color:#bbb">Over a picture</div>
      <p style="font-size:10px">Tiny words</p>
      <input value="zooms" style="font-size:13px">
      <div style="width:600px">Wide</div>
      <div>Our story</div><h2>How it began</h2>
      <div>Weeks 1 and 2</div><h2>Setting type</h2>`);
    const { code, lines } = await run("look", file, "--out", out);

    expect(code).toBe(1);
    const said = lines.map((line) => line.replace(`${file} `, ""));
    expect(said.slice(0, -1)).toEqual([
      'phone: text under 12 px: "Tiny words"',
      'phone: a small label above a heading: "Our story"; delete it, the heading says it',
      "phone: the page scrolls sideways by 218 px",
      "phone: a field under 16 px, so an iPhone zooms in on focus",
      'phone: contrast too low: "Pale words", "Pale card", "Pale on a sibling", "Over a picture"',
      'desk: text under 12 px: "Tiny words"',
      'desk: a small label above a heading: "Our story"; delete it, the heading says it',
      'desk: contrast too low: "Pale words", "Pale card", "Pale on a sibling", "Over a picture"',
      "320 px wide: the page scrolls sideways by 288 px",
      "600 px wide: the page scrolls sideways by 8 px",
    ]);
  }, 60_000);

  it("names a drawing's labels that are lost on a shape or touch each other", async () => {
    const { file, out } = built(`
      <svg width="380" height="400" font-size="16">
        <rect width="200" height="120" fill="#222"/>
        <text x="20" y="30" fill="#fff">On its shape</text>
        <text x="100" y="60" fill="#fff">Half off its shape</text>
        <text x="20" y="90" fill="#444">Dark on dark</text>
        <path d="M0 160H380" stroke="#ddd"/>
        <text x="20" y="165">On a grid line</text>

        <text x="20" y="220">First glimpse</text>
        <text x="20" y="235">21:00</text>
        <text x="20" y="280" textLength="80">Beside</text>
        <text x="103" y="280">it</text>
        <text x="20" y="330">Has room<tspan x="20" dy="18">in two lines</tspan></text>
        <text x="20" y="370">below it</text>

        <text x="250" y="230">Struck by a dot</text>
        <circle cx="260" cy="225" r="4" fill="#c22"/>
        <text x="250" y="280">Clear of a dot</text>
        <circle cx="240" cy="275" r="4" fill="#c22"/>
      </svg>`);
    const { lines } = await run("look", file, "--out", out);

    const onDesk = lines
      .filter((line) => line.includes(" desk: "))
      .map((line) => line.replace(`${file} desk: `, ""));
    expect(onDesk).toEqual([
      'contrast too low: "Dark on dark"',
      'text runs onto a colour it cannot be read on; move it clear of the edge: "Half off its shape"',
      'a drawn mark runs into a label: "Struck by a dot"',
      'text almost touches other text: "First glimpse" and "21:00", "Beside" and "it"',
      'a line runs through text: "On a grid line"',
    ]);
  }, 60_000);

  it("names a drawing cut where nothing shows its side, and a line that points at nothing", async () => {
    const { file, out } = built(`
      <style>svg { position: absolute; left: 40px; }</style>
      <svg aria-label="Cut wave" width="300" height="150" style="top:0">
        <path d="M20 100Q160 40 340 100V130H20Z" fill="#275"/>
      </svg>
      <svg aria-label="Scene" width="300" height="150" style="top:160px">
        <rect width="300" height="150" fill="#cde"/>
        <path d="M20 100Q160 40 340 100V130H20Z" fill="#275"/>
      </svg>
      <svg aria-label="Panel" width="300" height="150" style="top:320px;background:#cde">
        <path d="M20 100Q160 40 340 100V130H20Z" fill="#275"/>
      </svg>
      <svg aria-label="Parts" width="300" height="300" style="top:480px" stroke="#111">
        <circle cx="220" cy="40" r="20" fill="none"/>
        <g stroke="none"><text x="20" y="45">Finds it</text><text x="20" y="125">Falls short</text><text x="20" y="205">2 m</text></g>
        <path d="M90 40H215"/>
        <path d="M100 120L190 140"/>
        <path d="M60 200H280"/>
      </svg>`);
    const { lines } = await run("look", file, "--out", out);

    const onDesk = lines
      .filter((line) => line.includes(" desk: "))
      .map((line) => line.replace(`${file} desk: `, ""));
    expect(onDesk).toEqual([
      "a drawing cut off at an edge nobody can see (Cut wave: right); keep every shape inside its viewBox, or run it to the edge of the screen",
      'a line from a label that points at nothing: "Falls short"; end it on the part it names',
    ]);
  }, 60_000);

  it("names text cut by the edge between two colours, not text on a gradient", async () => {
    const { file, out } = built(`
      <style>
        div { position: absolute; left: 0; width: 380px; height: 100px; }
        p { margin: 0; line-height: 20px; padding-top: 40px; }
      </style>
      <div style="top:0;background:linear-gradient(#fee 50px,#fa9 50px)"><p>Across the edge</p></div>
      <div style="top:100px;background:linear-gradient(90deg,#fee 60px,#fa9 60px)"><p>Across a side edge</p></div>
      <div style="top:200px;background:linear-gradient(#fee 70px,#fa9 70px)"><p>Above the edge</p></div>
      <div style="top:300px;background:linear-gradient(#fee,#fa9)"><p>On a gradient</p></div>
      <div style="top:400px"><p><mark style="background:linear-gradient(#fff 50%,#fd6 50%)">Under a marker pen</mark></p></div>`);
    const { lines } = await run("look", file, "--out", out);

    const onDesk = lines
      .filter((line) => line.includes(" desk: "))
      .map((line) => line.replace(`${file} desk: `, ""));
    expect(onDesk).toEqual([
      'the edge between two colours cuts through text; put the line on one of them: "Across the edge", "Across a side edge"',
    ]);
  }, 60_000);

  it("names what collides, and leaves a line behind a card alone", async () => {
    const { file, out } = built(`
      <style>
        div { position: absolute; }
        .rule { height: 1px; width: 300px; background: #111; }
        .card { background: #fff; padding: 9px; }
        button { font: 16px Own; border: 1px solid; height: 40px; }
        .framed::after {
          content: "";
          position: absolute;
          inset: 0;
          border: 1px solid #111;
        }
        .flap::before {
          content: "";
          position: absolute;
          inset: 0 0 auto;
          height: 30px;
          border-bottom: 1px solid #111;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
        }
      </style>
      <div style="top:20px">Below the other</div>
      <div style="top:24px">Printed on top</div>
      <div style="top:100px">Struck through</div>
      <div class="rule" style="top:110px"></div>
      <div class="rule" style="top:160px"></div>
      <div class="card" style="top:141px">On its own card</div>
      <div style="top:220px;width:60px;overflow:hidden;white-space:nowrap">Longer than its box</div>
      <div style="top:260px">Half hidden</div>
      <div class="card" style="top:255px;left:50px;width:60px;height:20px"></div>
      <div style="top:300px"><button style="width:50px;white-space:nowrap">Spills out</button></div>
      <div style="top:360px"><button>Sits low</button></div>
      <div class="rule" style="top:401px"></div>
      <div style="top:440px"><button>Has room</button></div>
      <div class="rule" style="top:500px"></div>
      <div style="top:540px">Close above</div>
      <div style="top:552px">Close below</div>
      <div style="top:600px;height:12px;overflow:hidden">Feet cut away</div>
      <div style="top:640px;height:18px;width:80px;overflow:hidden">Clamped to one line</div>
      <div style="top:680px;width:200px;height:30px;overflow:hidden">
        <p style="margin:0">Whole in its box</p>
        <div style="top:0;left:250px">Past the edge</div>
      </div>
      <div style="top:740px;rotate:-8deg">Stamped above</div>
      <div style="top:757px;rotate:-8deg">Stamped below</div>
      <svg style="position:absolute;top:800px" width="300" height="60">
        <path d="M40 0L52 60" stroke="#111" stroke-width="2"/>
        <text x="30" y="34" font-size="12">02:00</text>
        <path d="M140 0L152 60" stroke="#111" stroke-width="2"/>
        <text x="130" y="34" font-size="12" stroke="#fff" stroke-width="6" paint-order="stroke">03:00</text>
      </svg>
      <div class="framed" style="top:880px">Jammed in a frame</div>
      <div class="framed" style="top:920px;padding:8px">Padded in a frame</div>
      <div style="top:980px"><button>Under a number</button></div>
      <div style="top:1000px;font-size:60px;line-height:1">31</div>
      <div class="flap" style="top:1100px;padding:20px">Under a flap</div>
      <div style="top:1200px;line-height:20px">Right above</div>
      <div style="top:1220px"><button>Pressed on</button></div>
      <div style="top:1300px;line-height:20px">Well above</div>
      <div style="top:1336px"><button>Set apart</button></div>
      <div style="top:1400px;font-size:60px;line-height:1">Big</div>
      <div style="top:1450px">Under its feet</div>`);
    const { lines } = await run("look", file, "--out", out);

    const onDesk = lines
      .filter((line) => line.includes(" desk: "))
      .map((line) => line.replace(`${file} desk: `, ""));
    expect(onDesk).toEqual([
      'a drawn mark runs into a label: "02:00"',
      'text over other text: "Below the other" and "Printed on top"',
      'text almost touches other text: "Close above" and "Close below", "Big" and "Under its feet"',
      'something covers text: "Half hidden"',
      'a line runs through text: "Struck through", "02:00", "31"',
      'text against the edge beside it, with no padding: "Jammed in a frame"',
      'text runs over a button or field: "31" and "Under a number"',
      'text cut off: "Longer than its box", "Feet cut away"',
      'text wider than its button: "Spills out"',
      'a button sits on a line with no gap: "Sits low"',
      'no gap between text and a button: "Right above" and "Pressed on"',
    ]);
  }, 60_000);

  it("names a box whose corner does not follow the box around it", async () => {
    const { file, out } = built(`
      <style>
        section { position: relative; width: 300px; height: 100px; margin: 10px; border-radius: 20px; background: #ddd; }
        div { position: absolute; inset: 8px; background: #fff; }
      </style>
      <p>Boxes in boxes</p>
      <section><div class="round" style="border-radius:20px"></div></section>
      <section><div class="square"></div></section>
      <section><div class="matched" style="border-radius:12px"></div></section>
      <section><div class="pill" style="border-radius:99px"></div></section>
      <section><div class="uneven" style="inset:8px 30px"></div></section>
      <section><div class="deep" style="inset:24px"></div></section>
      <section><div class="flush" style="inset:0;border-radius:20px"></div></section>
      <section><div class="badge" style="inset:-8px -8px auto auto;width:24px;height:24px"></div></section>`);
    const { lines } = await run("look", file, "--out", out);

    const onDesk = lines
      .filter((line) => line.includes(" desk: "))
      .map((line) => line.replace(`${file} desk: `, ""));
    expect(onDesk).toEqual([
      "a corner that does not follow the box around it: .round in section is 20 px, 12 px fits; .square in section is 0 px, 12 px fits; use data-nest or var(--radius-inner)",
    ]);
  }, 60_000);

  it("names a wide drawing squeezed onto a phone, and one that is a box", async () => {
    const { file, out } = built(`
      <style>body { margin: 0; } svg { display: block; width: 100%; }</style>
      <svg viewBox="0 0 1200 600">
        <rect x="200" y="100" width="700" height="400"/>
        <text x="200" y="80" font-size="18">High water</text>
      </svg>
      <svg viewBox="0 0 1440 90" height="90" preserveAspectRatio="none">
        <text x="20" y="60" font-size="60">Low water</text>
      </svg>`);
    const { lines } = await run("look", file, "--site", "--out", out);

    const said = lines.map((line) => line.replace(`${file} `, ""));
    expect(said.slice(0, -1)).toEqual([
      'phone: labels in a drawing under 11 px on this screen: "High water"; draw a version for this width',
      'phone: letters in a drawing stretched: "Low water"; keep its proportions and draw a version for this width',
      "desk: the main picture is a box with labels (plain shapes: 1); draw the curve, the map or the object itself",
    ]);
  }, 60_000);

  it("names a label in a font that never loaded, and a table a phone cuts", async () => {
    const { file, out } = built(`
      <style>body { margin: 0; } svg { display: block; width: 100%; }</style>
      <svg viewBox="0 0 390 300">
        <path d="M0 200 C100 200 100 90 200 90 C300 90 300 200 390 200"/>
        <text x="20" y="40" font-size="20" font-family="Georgia, serif">Cork</text>
      </svg>
      <code style="font-family:monospace">bun add</code>
      <div style="overflow-x:auto">
        <table style="width:900px"><tr><th>Crop</th><th>Sow</th></tr></table>
      </div>`);
    const { lines } = await run("look", file, "--site", "--out", out);

    const said = lines.map((line) => line.replace(`${file} `, ""));
    expect(said.slice(0, -1)).toEqual([
      'phone: text in a typeface the page did not load: "Cork" (Georgia); set it in one it did',
      "phone: a table cut off at the edge (Crop, Sow); stack each row on this width",
      'desk: text in a typeface the page did not load: "Cork" (Georgia); set it in one it did',
    ]);
  }, 60_000);

  it("opens the phone with a touch screen, and names a button too short for it", async () => {
    const { file, out } = built(`
      <style>
        body { margin: 0; }
        svg { display: block; width: 100%; }
        a { display: inline-block; background: #111; color: #fff; }
        .grows { height: 30px; }
        @media (pointer: coarse) { .grows { height: 44px; } }
      </style>
      <svg viewBox="0 0 390 300">
        <path d="M0 200 C100 200 100 90 200 90 C300 90 300 200 390 200"/>
      </svg>
      <a style="height:32px">Too short</a>
      <a class="grows">Grows on touch</a>`);
    const { lines } = await run("look", file, "--site", "--out", out);

    const said = lines.map((line) => line.replace(`${file} `, ""));
    expect(said.slice(0, -1)).toEqual([
      'phone: a button under 40 px tall, hard to press with a thumb: "Too short" (32 px)',
    ]);
  }, 60_000);

  it("accepts a main picture that draws a curve", async () => {
    const { file, out } = built(`
      <style>body { margin: 0; } svg { display: block; width: 100%; }</style>
      <svg viewBox="0 0 1200 600">
        <path d="M0 300 C200 300 200 90 400 90 C600 90 600 300 800 300"/>
        <text x="200" y="500" font-size="48">High water</text>
      </svg>`);
    const { code } = await run("look", file, "--site", "--out", out);
    expect(code).toBe(0);
  }, 60_000);

  it("passes a sound page, and asks a site for a main picture and plain copy", async () => {
    const { file, out } = built("<h1>Bread by eight</h1><p>Open 7 — 13.</p>");

    const screen = await run("look", file, "--out", out);
    expect(screen.lines).toEqual([`PASS; now look at the pictures in ${out}`]);
    expect(screen.code).toBe(0);

    const site = await run("look", file, "--site", "--out", out);
    expect(site.code).toBe(1);
    expect(site.lines[0]).toContain('phone: em dash: "Open 7 — 13."');
    expect(site.lines.join("\n")).toContain("desk: no main picture");
  }, 60_000);

  it("names a site whose sections all put the content beside the heading", async () => {
    const beside = (heading: string) => `
      <section class="beside"><h2>${heading}</h2><p>Rye, water and salt.</p></section>`;
    const below = (heading: string) => `
      <section><h2>${heading}</h2><p>Rye, water and salt.</p></section>`;
    const site = (...sections: string[]) =>
      built(`
        <style>
          .beside { display: grid; grid-template-columns: 1fr 2fr; }
          .beside p { height: 200px; }
        </style>
        <h1>Bread by eight</h1>${sections.join("")}`);
    const seen = async ({ file, out }: ReturnType<typeof built>) => {
      const { lines } = await run("look", file, "--site", "--out", out);
      return lines.filter((line) => line.includes(" sections set "));
    };

    const alike = site(beside("Flour"), beside("Oven"), beside("Prices"));
    expect(await seen(alike)).toEqual([
      `${alike.file} desk: 3 of 3 sections set the heading at the left and the content beside it; keep one and give each other section its own shape`,
    ]);

    const varied = site(beside("Flour"), below("Oven"), below("Prices"));
    expect(await seen(varied)).toEqual([]);
  }, 60_000);

  it("names a site with an empty right half, and headings just out of line", async () => {
    const site = (columns: string, oven: string) =>
      built(`
        <style>
          body { margin: 0; }
          svg { display: block; width: 100%; }
          section { padding: 0 40px; border-bottom: 1px solid; }
          ul { list-style: none; margin: 0; padding: 0; }
          li { font-size: min(100px, 16vw); line-height: 160px; }
          @media (min-width: 1000px) {
            ul { display: grid; grid-template-columns: ${columns}; }
          }
        </style>
        <svg viewBox="0 0 1200 600">
          <path d="M0 300 C200 300 200 90 400 90 C600 90 600 300 800 300"/>
        </svg>
        <section><h2>Flour</h2><ul><li>Rye<li>Wheat<li>Spelt</ul></section>
        <section style="padding-left:${oven}"><h2>Oven</h2></section>`);
    const seen = async ({ file, out }: ReturnType<typeof built>) => {
      const { lines } = await run("look", file, "--site", "--out", out);
      return lines
        .slice(0, -1)
        .map((line) =>
          line.replace(`${file} `, "").replace(/\d+ px from/, "N px from"),
        );
    };

    expect(await seen(site("1fr", "64px"))).toEqual([
      'desk: headings start at different left edges: "Flour" at 40 px, "Oven" at 64 px; start every section at one line',
      'desk: everything sits in the left half of the page for N px from "Flour"; use the full width: larger entries, columns, or a picture beside them',
    ]);
    expect(await seen(site("repeat(3, 1fr)", "40px"))).toEqual([]);
  }, 60_000);

  it("names words, hints and pictures a reader cannot use", async () => {
    const line = "Every loaf rests overnight before the oven is lit again. ";
    const { file, out } = built(`
      <h1>Bread by eight</h1>
      <p style="font-size:12px">${line.repeat(12)}</p>
      <p style="max-width:60ch">${line.repeat(12)}</p>
      <style>.pale::placeholder { color: #aaa } .dark::placeholder { color: #555 }</style>
      <input class="pale" placeholder="Your name" style="font-size:16px">
      <input class="dark" placeholder="Your street" style="font-size:16px">
      <img src="gone.png" width="40" height="40" alt="">`);
    const { lines } = await run("look", file, "--out", out);

    const said = lines.map((text) => text.replace(`${file} `, ""));
    expect(said).toContain(
      'desk: a placeholder under 4.5 contrast: "Your name" (2.3)',
    );
    expect(said).toContain("desk: a picture that does not load: gone.png");
    expect(said.filter((text) => text.includes("lines too long"))).toEqual([
      expect.stringMatching(
        /^desk: .*: "Every loaf rests overnight befor" \(\d+ characters\); /,
      ),
    ]);
  }, 60_000);

  it("names what goes wrong when a reader scrolls, points, tabs or resizes", async () => {
    const { file, out } = built(`
      <style>
        .bar { position: fixed; inset: 0 0 auto; height: 60px; background: #fff; }
        button { font: inherit; }
        .waits, .scripted { opacity: 0; }
        .js .scripted { opacity: 1; }
        .grows:hover { padding: 20px; }
        .bare:focus { outline: none; }
        @media (600px <= width < 700px) { .wide { width: 900px; } }
      </style>
      <script>document.documentElement.classList.add("js")</script>
      <h1 style="margin-top:80px">Bread by eight</h1>
      <p><button class="grows">Order</button> <button class="calm">Call</button></p>
      <p><a class="bare" href="#prices">Prices</a></p>
      <p class="scripted">Baked on site</p>
      <div class="wide">Rye</div>
      <p class="waits" style="margin-top:1200px">Closed on Monday</p>
      <a href="#top" style="position:absolute;top:20px">Behind</a>
      <div class="bar"></div>`);
    const { lines } = await run("look", file, "--out", out);

    const said = lines
      .map((text) => text.replace(`${file} `, ""))
      .filter((text) => /^(desk|\d+ px wide): /.test(text));
    expect(said).toEqual([
      'desk: still transparent after scrolling to it: "Closed on Monday"',
      'desk: pointing at a control moves what is around it: "Order"; change its colour or transform, not its size',
      'desk: keyboard: focus shows no ring on <a> "bare"',
      'desk: keyboard: focus lands behind a bar on <a> "Behind"; set scroll-padding',
      'desk: text that stays hidden when no script runs: "Baked on site", "Closed on Monday"; hide it only under a class the script sets',
      "600 px wide: the page scrolls sideways by 308 px",
    ]);
  }, 60_000);

  it("names what an earlier build had and this one lost", async () => {
    const before = built(`
      <h1>Bread by eight</h1><a href="/prices">Prices</a><a href="/find">Find us</a>
      <label>Name <input name="name" style="font-size:16px"></label>`);
    const after = built('<h1>Bread by eight</h1><a href="/prices">Costs</a>');
    const args = ["--before", before.file, "--out", after.out];
    const { code, lines } = await run("look", after.file, ...args);

    expect(code).toBe(1);
    expect(lines.slice(0, -1)).toEqual([
      `${after.file} desk: links the earlier page had: /find`,
      `${after.file} desk: fields the earlier page had: name`,
    ]);
  }, 60_000);
});

describe("ui migrate", () => {
  function project(files: Record<string, string>) {
    const root = mkdtempSync(join(tmpdir(), "ui-migrate-"));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return root;
  }

  it("swaps names in one pass and leaves the files alone without --write", async () => {
    const root = project({
      "map.json": JSON.stringify({ bg: "surface", "--surface": "--card-bg" }),
      "src/app.css":
        ":root { --bg: #fff; --surface: #eee; --bg-strong: #000; }\n.a { color: var(--bg); }",
      "src/App.tsx": 'el.style.setProperty("--surface", x);',
      "node_modules/x/a.css": ".a { color: var(--bg); }",
    });
    const map = join(root, "map.json");
    const dry = await run("migrate", "--map", map, "--root", root);
    expect(dry.code).toBe(0);
    expect(dry.lines).toEqual([
      "src/App.tsx:1 --surface -> --card-bg",
      "src/app.css:1 --bg -> --surface",
      "src/app.css:1 --surface -> --card-bg",
      "src/app.css:2 --bg -> --surface",
      "would rename 4 names in 2 files",
    ]);
    expect(readFileSync(join(root, "src/app.css"), "utf8")).toContain(
      "--bg: #fff",
    );

    await run("migrate", "--map", map, "--root", root, "--write");
    expect(readFileSync(join(root, "src/app.css"), "utf8")).toBe(
      ":root { --surface: #fff; --card-bg: #eee; --bg-strong: #000; }\n.a { color: var(--surface); }",
    );
    expect(readFileSync(join(root, "src/App.tsx"), "utf8")).toContain(
      '"--card-bg"',
    );
    expect(readFileSync(join(root, "node_modules/x/a.css"), "utf8")).toContain(
      "var(--bg)",
    );
  });

  it("refuses to merge a token into one the project already declares", async () => {
    const root = project({
      "map.json": JSON.stringify({ bg: "surface" }),
      "src/app.css": ":root { --bg: #fff; --surface: #eee; }",
    });
    const { code, lines } = await run(
      "migrate",
      "--map",
      join(root, "map.json"),
      "--root",
      root,
    );
    expect(code).toBe(2);
    expect(lines).toEqual([
      "ui migrate: the project already declares --surface",
    ]);
  });
});
