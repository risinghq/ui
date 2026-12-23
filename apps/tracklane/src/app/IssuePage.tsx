import { Button } from "@risinghq/ui/solid/button";
import { Badge } from "@risinghq/ui/solid/elements";
import { Icon } from "@risinghq/ui/solid/icon";
import { Select } from "@risinghq/ui/solid/select";
import { Panel } from "@risinghq/ui/solid/shell";
import { Timeline, type TimelineEvent } from "@risinghq/ui/solid/timeline";
import { PanelRight } from "lucide";
import { For, Show, createSignal, onSettled } from "solid-js";

import {
  ISSUES,
  MEMBERS,
  PRIORITIES,
  STATUSES,
  href,
  member,
  project,
  type Issue,
  type Priority,
  type Status,
} from "./data.ts";
import { Frame, TEAM_CRUMB } from "./Frame.tsx";

import "./issue-page.css";
import { editIssue, issue as edited } from "./store.ts";

const people = [
  { value: "", label: "Nobody" },
  ...MEMBERS.map((m) => ({ value: m.id, label: m.name })),
];

function Activity(props: { issue: Issue }) {
  const events = (): TimelineEvent[] => [
    {
      // Support files the bugs; a project's lead files its other work.
      title: `${member(props.issue.labels.includes("Bug") ? "leo" : (project(props.issue.project)?.lead ?? "leo"))!.name} opened the issue`,
      date: props.issue.created,
      status: "complete",
    },
    ...props.issue.comments.map((c) => ({
      title: member(c.by)?.name ?? "Someone",
      date: c.on,
      description: c.text,
      status: "complete" as const,
    })),
  ];
  return <Timeline label="Activity" items={events()} />;
}

export function IssuePage(props: { id: string }) {
  const seed = ISSUES.find((i) => i.id === props.id)!;
  const issue = () => edited(props.id) ?? seed;
  const p = () => project(issue().project);
  // Wide screens show the properties beside the issue; under 64rem the panel
  // covers the issue, so there it waits for the Properties button. Until the
  // reader picks, CSS decides by width, so the server render does not guess.
  const [open, setOpen] = createSignal<boolean>();
  const [wide, setWide] = createSignal(true);
  onSettled(() => {
    const query = matchMedia("(min-width: 64rem)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  });
  const shown = () => open() ?? wide();
  return (
    <Frame
      crumbs={[
        TEAM_CRUMB,
        ...(p() ? [{ label: p()!.name, href: href.project(p()!.slug) }] : []),
        { label: issue().id, href: href.issue(issue().id) },
      ]}
      actions={
        <Button
          class="issue-props-toggle"
          variant="ghost"
          size="sm"
          aria-expanded={String(shown()) as "true" | "false"}
          aria-controls="issue-props"
          onClick={() => setOpen(!shown())}
        >
          <Icon icon={PanelRight} />
          Properties
        </Button>
      }
      panel={
        <Panel
          id="issue-props"
          aria-label="Properties"
          class="issue-props"
          data-open={open() === undefined ? undefined : String(open())}
          onClose={() => setOpen(false)}
        >
          <h2>Properties</h2>
          <Select
            label="Status"
            options={STATUSES}
            value={issue().status}
            onValueChange={(v) =>
              v && editIssue(props.id, { status: v as Status })
            }
          />
          <Select
            label="Priority"
            options={PRIORITIES}
            value={issue().priority}
            onValueChange={(v) =>
              v && editIssue(props.id, { priority: v as Priority })
            }
          />
          <Select
            label="Assignee"
            options={people}
            value={issue().assignee ?? ""}
            onValueChange={(v) =>
              editIssue(props.id, { assignee: v || undefined })
            }
          />
          <dl data-slot="description-list">
            <div>
              <dt>Labels</dt>
              <dd>
                <For each={issue().labels}>
                  {(label) => <Badge>{label}</Badge>}
                </For>
              </dd>
            </div>
            <div>
              <dt>Project</dt>
              <dd>
                <Show when={p()} fallback="None">
                  {(proj) => (
                    <a href={href.project(proj().slug)}>{proj().name}</a>
                  )}
                </Show>
              </dd>
            </div>
            <div>
              <dt>Cycle</dt>
              <dd>
                <Show when={issue().cycle} fallback="None">
                  {(n) => <a href={href.cycle(n())}>Cycle {n()}</a>}
                </Show>
              </dd>
            </div>
          </dl>
        </Panel>
      }
    >
      <article class="issue">
        <p class="issue-id">{issue().id}</p>
        <h1>{issue().title}</h1>
        <p class="issue-body">{issue().description}</p>
        <h2>Activity</h2>
        <Activity issue={issue()} />
      </article>
    </Frame>
  );
}
