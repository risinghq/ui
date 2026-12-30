import { Board, type BoardValue } from "@risinghq/ui/solid/board";
import { Badge } from "@risinghq/ui/solid/elements";
import { PageHeader } from "@risinghq/ui/solid/layout";
import { Waterfall, type Span } from "@risinghq/ui/solid/waterfall";
import { Show, createMemo, createSignal } from "solid-js";

import {
  ME,
  PROJECTS,
  STATUSES,
  TODAY,
  href,
  member,
  project,
  type Status,
} from "./data.ts";
import { Frame, TEAM_CRUMB } from "./Frame.tsx";
import { IssueTable, shortDate } from "./IssueTable.tsx";
import { Assignee, PriorityMark } from "./marks.tsx";

import "./views.css";
import { boardOrder, issues, moveCard } from "./store.ts";

export function MyIssues() {
  return (
    <Frame place="mine" crumbs={[{ label: "My issues", href: href.home }]}>
      <PageHeader
        title="My issues"
        description={`Assigned to ${member(ME)!.name}, across every project.`}
      />
      <IssueTable
        label="My issues"
        scope={(i) => i.assignee === ME}
        fixed={["assignee"]}
      />
    </Frame>
  );
}

export function Issues() {
  return (
    <Frame
      place="issues"
      crumbs={[TEAM_CRUMB, { label: "Issues", href: href.issues }]}
    >
      <PageHeader
        title="Issues"
        description="Every issue the Payments team holds."
      />
      <IssueTable label="Issues" />
    </Frame>
  );
}

export function IssueBoard() {
  const cards = createMemo(() =>
    issues().map((issue) => ({
      ...issue,
      value: issue.id,
      label: issue.title,
    })),
  );
  const [moved, setMoved] = createSignal("");
  return (
    <Frame
      place="board"
      crumbs={[TEAM_CRUMB, { label: "Board", href: href.board }]}
    >
      <PageHeader
        title="Board"
        description="Drag a card, or pick it up with Space and move it with the arrow keys."
      />
      <Board
        class="issue-board"
        label="Issues by status"
        columns={STATUSES}
        cards={cards()}
        value={boardOrder() as BoardValue}
        onValueChange={(next, change) => {
          moveCard(next, change.key, change.to as Status);
          const to = STATUSES.find((s) => s.value === change.to)!.label;
          setMoved(`${change.key} moved to ${to}.`);
        }}
        onCardOpen={(card) => location.assign(href.issue(card.id))}
      >
        {(card) => (
          <span class="issue-card">
            <span class="issue-card-top">
              {card().id}
              <Assignee id={card().assignee} />
            </span>
            <strong>{card().title}</strong>
            <span class="issue-card-meta">
              <PriorityMark priority={card().priority} />
              <Show when={project(card().project)}>
                {(p) => <Badge>{p().name}</Badge>}
              </Show>
            </span>
          </span>
        )}
      </Board>
      <p class="ui-visually-hidden" role="status">
        {moved()}
      </p>
    </Frame>
  );
}

const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const month = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});
const PROJECT_STATUS = {
  planned: "Planned",
  progress: "In progress",
  done: "Done",
};

/** The first of each month from the earliest start to the latest target. */
function monthTicks(from: number, to: number) {
  const ticks: { time: number; label: string }[] = [];
  const at = new Date(from);
  at.setUTCDate(1);
  at.setUTCMonth(at.getUTCMonth() + 1);
  while (at.getTime() < to) {
    const label = month.format(at);
    ticks.push({
      time: at.getTime(),
      label: at.getUTCMonth() === 0 ? `${label} ${at.getUTCFullYear()}` : label,
    });
    at.setUTCMonth(at.getUTCMonth() + 1);
  }
  return ticks;
}

export function Roadmap() {
  const spans: Span[] = PROJECTS.map((p) => ({
    value: p.slug,
    label: p.name,
    start: ms(p.start),
    duration: ms(p.target) - ms(p.start),
  }));
  const from = Math.min(...spans.map((s) => s.start)) - 7 * 864e5;
  const to = Math.max(...spans.map((s) => s.start + s.duration)) + 7 * 864e5;
  const done = (slug: string) => {
    const own = issues().filter((i) => i.project === slug);
    return own.length
      ? Math.round(
          (100 * own.filter((i) => i.status === "done").length) / own.length,
        )
      : 0;
  };
  const [picked, setPicked] = createSignal<string | null>(PROJECTS[0]!.slug);
  return (
    <Frame place="roadmap" crumbs={[{ label: "Roadmap", href: href.roadmap }]}>
      <PageHeader
        title="Roadmap"
        description="Every project from its start to its target date. Pick a row to see it."
      />
      <Waterfall
        class="roadmap"
        label="Projects by date"
        heading="Project"
        items={spans}
        range={[from, to]}
        ticks={monthTicks(from, to)}
        marks={[{ time: ms(TODAY), label: "Today" }]}
        columns={[
          {
            label: "Lead",
            cell: (s) => member(project(s.value)?.lead)?.name.split(" ")[0],
          },
          { label: "Done", cell: (s) => `${done(s.value)}%` },
        ]}
        color={(s) => project(s.value)?.color}
        format={(time: number) =>
          shortDate(new Date(time).toISOString().slice(0, 10))
        }
        getBarLabel={(s: Span) =>
          `${shortDate(new Date(s.start).toISOString().slice(0, 10))} to ${shortDate(new Date(s.start + s.duration).toISOString().slice(0, 10))}`
        }
        value={picked()}
        onValueChange={(value: string | null) => setPicked(value)}
      />
      <Show when={project(picked() ?? undefined)}>
        {(p) => (
          <article class="roadmap-pick">
            <header>
              <h2>{p().name}</h2>
              <Badge>{PROJECT_STATUS[p().status]}</Badge>
            </header>
            <p>{p().summary}</p>
            <p class="roadmap-dates">
              {shortDate(p().start)} → {shortDate(p().target)} · led by{" "}
              {member(p().lead)?.name}
            </p>
            <a
              data-slot="button"
              data-variant="outline"
              href={href.project(p().slug)}
            >
              Open {p().name}
            </a>
          </article>
        )}
      </Show>
    </Frame>
  );
}
