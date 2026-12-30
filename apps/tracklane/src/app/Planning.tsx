import { Button } from "@risinghq/ui/solid/button";
import { DateRangeField } from "@risinghq/ui/solid/date-field";
import { Badge } from "@risinghq/ui/solid/elements";
import { Icon } from "@risinghq/ui/solid/icon";
import { PageHeader } from "@risinghq/ui/solid/layout";
import { Dialog } from "@risinghq/ui/solid/overlay";
import { Progress } from "@risinghq/ui/solid/range";
import { addDays, daysBetween, formatDateRange } from "@ui-sdk/solid/date";
import { Box, IterationCw } from "lucide";
import { For, Show, createSignal } from "solid-js";

import {
  CYCLES,
  CURRENT_CYCLE,
  TODAY,
  href,
  member,
  type Cycle,
  type Project,
} from "./data.ts";
import { Frame, TEAM_CRUMB } from "./Frame.tsx";
import { IssueTable, shortDate } from "./IssueTable.tsx";

import "./planning.css";
import { addCycle, cycles, issues } from "./store.ts";

const range = (c: Cycle) => formatDateRange(c.start, c.end, "en");

function progress(scope: (i: ReturnType<typeof issues>[number]) => boolean) {
  const own = issues().filter(scope);
  const done = own.filter((i) => i.status === "done").length;
  return {
    total: own.length,
    done,
    percent: own.length ? Math.round((100 * done) / own.length) : 0,
  };
}

export function ProjectPage(props: { project: Project }) {
  const p = () => props.project;
  const stats = () => progress((i) => i.project === p().slug);
  return (
    <Frame
      place={`project:${p().slug}`}
      crumbs={[TEAM_CRUMB, { label: p().name, href: href.project(p().slug) }]}
    >
      <PageHeader
        title={
          <>
            <span class="project-icon" style={{ "--project-color": p().color }}>
              <Icon icon={Box} />
            </span>
            {p().name}
          </>
        }
        description={p().summary}
      />
      <dl data-slot="description-list" class="facts">
        <div>
          <dt>Lead</dt>
          <dd>{member(p().lead)?.name}</dd>
        </div>
        <div>
          <dt>Dates</dt>
          <dd>
            {shortDate(p().start)} → {shortDate(p().target)}
          </dd>
        </div>
        <div>
          <dt>Issues</dt>
          <dd>
            {stats().done} of {stats().total} done
          </dd>
        </div>
      </dl>
      <Progress
        class="facts-progress"
        value={stats().percent}
        label="Progress"
      />
      <IssueTable
        label={`${p().name} issues`}
        scope={(i) => i.project === p().slug}
        fixed={["project"]}
      />
    </Frame>
  );
}

export function CyclePage(props: { cycle: Cycle }) {
  const c = () => props.cycle;
  const stats = () => progress((i) => i.cycle === c().number);
  const state = () =>
    c().end < TODAY ? "Completed" : c().start > TODAY ? "Upcoming" : "Current";
  return (
    <Frame
      place="cycles"
      crumbs={[
        TEAM_CRUMB,
        { label: "Cycles", href: href.cycles },
        { label: `Cycle ${c().number}`, href: href.cycle(c().number) },
      ]}
    >
      <PageHeader
        title={`Cycle ${c().number}`}
        description={`${range(c())}. ${stats().done} of ${stats().total} issues done.`}
        actions={<Badge>{state()}</Badge>}
      />
      <Progress
        class="facts-progress"
        value={stats().percent}
        label="Progress"
      />
      <IssueTable
        label={`Cycle ${c().number} issues`}
        scope={(i) => i.cycle === c().number}
      />
    </Frame>
  );
}

/** Schedules the next cycle: it starts after the last one ends and runs one to four weeks. */
function NewCycle() {
  const [open, setOpen] = createSignal(false);
  const first = () => addDays(cycles()[cycles().length - 1]!.end, 1);
  const [value, setValue] = createSignal<[string, string] | null>(null);
  const [made, setMade] = createSignal("");
  return (
    <>
      <Dialog
        open={open()}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setValue([first(), addDays(first(), 13)]);
        }}
        trigger="New cycle"
        variant="primary"
        title="New cycle"
        description="It starts after the last cycle ends and runs one to four weeks."
        actions={
          <Button
            variant="primary"
            disabled={!value()}
            onClick={() => {
              const [start, end] = value()!;
              const cycle = addCycle(start, end);
              setMade(`Cycle ${cycle.number} scheduled for ${range(cycle)}.`);
              setOpen(false);
            }}
          >
            Schedule cycle
          </Button>
        }
      >
        <DateRangeField
          label="Dates"
          value={value()}
          onValueChange={(next) => setValue(next)}
          min={first()}
          minDays={7}
          maxDays={28}
          presets={[
            { label: "One week", value: [first(), addDays(first(), 6)] },
            { label: "Two weeks", value: [first(), addDays(first(), 13)] },
            { label: "Four weeks", value: [first(), addDays(first(), 27)] },
          ]}
        />
      </Dialog>
      <p class="ui-visually-hidden" role="status">
        {made()}
      </p>
    </>
  );
}

export function Cycles() {
  const seeded = new Set(CYCLES.map((c) => c.number));
  return (
    <Frame
      place="cycles"
      crumbs={[TEAM_CRUMB, { label: "Cycles", href: href.cycles }]}
    >
      <PageHeader
        title="Cycles"
        description={`Two-week cycles. The current one ends ${shortDate(CURRENT_CYCLE.end)}.`}
        actions={<NewCycle />}
      />
      <ol class="cycle-list">
        <For each={[...cycles()].reverse()}>
          {(c) => {
            const stats = () => progress((i) => i.cycle === c.number);
            const state = () =>
              c.end < TODAY
                ? "Completed"
                : c.start > TODAY
                  ? "Upcoming"
                  : "Current";
            return (
              <li data-state={state().toLowerCase()}>
                <Icon icon={IterationCw} />
                <Show
                  when={seeded.has(c.number)}
                  fallback={<strong>Cycle {c.number}</strong>}
                >
                  <a href={href.cycle(c.number)}>Cycle {c.number}</a>
                </Show>
                <span>{range(c)}</span>
                <span>{daysBetween(c.start, c.end) + 1} days</span>
                <Badge>{state()}</Badge>
                <span class="cycle-done">
                  {stats().done} / {stats().total}
                </span>
                <Progress
                  value={stats().percent}
                  label={`Cycle ${c.number} progress`}
                  hideLabel
                />
              </li>
            );
          }}
        </For>
      </ol>
    </Frame>
  );
}
