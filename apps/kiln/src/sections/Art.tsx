import { AppWindow, GlyphField, Orbit, Vignette } from "@risinghq/ui/solid/art";
import { Spinner } from "@risinghq/ui/solid/elements";
import { Icon, type IconNode } from "@risinghq/ui/solid/icon";
import type { JSX } from "@solidjs/web";
import {
  CircleUser,
  Clock,
  Cookie,
  Database,
  Fingerprint,
  Globe,
  Layers,
  Lock,
  Mouse,
  SquareCheck,
} from "lucide";
import { For } from "solid-js";

import { Mark } from "../Mark.tsx";

/** A grey bar that stands for a line of text. Widths are percentages. */
export function Wires(props: { widths: readonly number[] }) {
  return (
    <span class="wires">
      <For each={props.widths}>
        {(width) => <span style={{ "inline-size": `${width}%` }} />}
      </For>
    </span>
  );
}

/** The status capsule that floats over a picture. */
export function Pill(props: { icon?: IconNode; children: JSX.Element }) {
  return (
    <span class="pill">
      {props.icon ? <Icon icon={props.icon} /> : <Spinner label="" />}
      {props.children}
    </span>
  );
}

const sheets = ["PDF", "DOCX", "XLSX"];

/** Files that pass under the reader one at a time. */
export function MediaDeck() {
  return (
    <Vignette
      label="PDF, DOCX and XLSX files parsed one after another"
      width={480}
      height={320}
    >
      <div class="art">
        <div class="window-bar">
          <span>example.com/files/brief.docx</span>
        </div>
        <div class="deck">
          <GlyphField
            class="art-heat"
            cols={64}
            rows={16}
            seed={5}
            scale={14}
            pattern="cloud"
          />
          <For each={sheets}>
            {(type, at) => (
              <span class="sheet" style={{ "--at": at() }}>
                <Wires widths={[60, 90, 82, 94, 70]} />
                <Wires widths={[88, 76, 40]} />
                <b>{type}</b>
              </span>
            )}
          </For>
          <Pill>Parsing file</Pill>
        </div>
      </div>
    </Vignette>
  );
}

/** A page that stays blank until its content arrives. */
export function SmartWait() {
  return (
    <Vignette
      label="Kiln waits while a page loads and reads it once the content is there"
      width={480}
      height={320}
    >
      <div class="art">
        <div class="window-bar">
          <span>app.example.com</span>
        </div>
        <div class="wait">
          <div class="wait-page">
            <Wires widths={[34, 88, 80]} />
            <span class="wait-cards">
              <span />
              <span />
              <span />
            </span>
            <Wires widths={[92, 64]} />
          </div>
          <GlyphField
            class="wait-blank"
            cols={74}
            rows={18}
            seed={9}
            scale={20}
            pattern="cloud"
          />
          <span class="wait-status">
            <Pill>Page is loading</Pill>
            <Pill icon={SquareCheck}>Content ready</Pill>
          </span>
        </div>
      </div>
    </Vignette>
  );
}

function FlowLink() {
  return (
    <span class="flow-link">
      <span />
      <span />
    </span>
  );
}

/** A request that goes from the user to Kiln to the index, and back. */
export function LiveFlow() {
  return (
    <Vignette
      label="A request goes from the user to Kiln and on to the index, and the answer comes back"
      width={480}
      height={280}
    >
      <div class="flow">
        <span class="flow-node">
          <span>
            <Icon icon={CircleUser} />
          </span>
          <small>User</small>
        </span>
        <FlowLink />
        <span class="flow-node" data-lead="">
          <span>
            <Mark size={44} />
          </span>
          <small>Kiln</small>
        </span>
        <FlowLink />
        <span class="flow-node">
          <span>
            <Icon icon={Database} />
          </span>
          <small>Index</small>
        </span>
      </div>
    </Vignette>
  );
}

/** What enhanced mode handles, circling the page it reads. */
export function Enhanced() {
  return (
    <Vignette
      label="Proxies, fingerprints, cookies and checks handled around one page"
      width={480}
      height={320}
    >
      <div class="orbit-art">
        <GlyphField
          class="art-heat"
          cols={56}
          rows={22}
          seed={3}
          scale={12}
          pattern="cloud"
        />
        <Orbit
          label=""
          rings={[
            [Globe, Fingerprint, Cookie, Lock, Mouse],
            [SquareCheck, Layers, Clock],
          ]}
          center={
            <AppWindow class="orbit-page" dots title="">
              <Wires widths={[70, 90, 54]} />
            </AppWindow>
          }
        />
      </div>
    </Vignette>
  );
}

/** A source page, with the credit its owner earns for the read. */
export function Provider() {
  return (
    <Vignette
      label="An encyclopedia page whose publisher is paid for the read"
      width={480}
      height={300}
      fade="bottom"
    >
      <div class="provider">
        <AppWindow dots title="encyclopedia.example/wiki/Kiln">
          <div class="provider-page">
            <span class="provider-head">
              <span />
              <Wires widths={[58, 34]} />
            </span>
            <Wires widths={[94, 88, 96, 72]} />
            <span class="provider-figure" />
          </div>
        </AppWindow>
        <Pill icon={SquareCheck}>Source paid for 1 read</Pill>
      </div>
    </Vignette>
  );
}

const batch = [
  "example.com/pricing",
  "example.com/docs/start",
  "example.org/changelog",
  "example.net/careers",
  "example.com/blog/launch",
];

/** A queue of addresses that finish one by one. */
export function Batch() {
  return (
    <Vignette
      label="A batch of addresses scraped at the same time"
      width={480}
      height={300}
      fade="bottom"
    >
      <ol class="batch">
        <For each={batch}>
          {(url, at) => (
            <li style={{ "--at": at() }}>
              <Icon icon={Globe} />
              {url}
              <span>
                <i />
              </span>
            </li>
          )}
        </For>
      </ol>
    </Vignette>
  );
}
