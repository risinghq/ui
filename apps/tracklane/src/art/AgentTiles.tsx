import { AppWindow, CardStack } from "@risinghq/ui/solid/art";
import { Avatar } from "@risinghq/ui/solid/avatar";
import { Icon } from "@risinghq/ui/solid/icon";
import {
  ALargeSmall,
  ArrowUp,
  AtSign,
  Blocks,
  Check,
  ChevronDown,
  Link,
  Paperclip,
  Plus,
  SignalHigh,
  Smile,
  Triangle,
  Video,
} from "lucide";
import { For, Show } from "solid-js";

import { StatusIcon } from "../Agents.tsx";
import { activity, assigned, properties } from "../data/agents.ts";
import { Mark } from "../Mark.tsx";

/** A person's initials or, for an agent, the mark. */
function Face(props: { name: string; agent?: boolean }) {
  return (
    <Show when={props.agent} fallback={<Avatar name={props.name} />}>
      <Mark size={16} />
    </Show>
  );
}

/** A comment box with the mention menu open over its corner. The first match
    is an agent. */
export function Mention(props: {
  text: string;
  query: string;
  matches: string[];
  tools?: boolean;
}) {
  return (
    <div class="mention">
      <div class="mention-box">
        <p>
          {props.text} <span class="mention-query">@{props.query}</span>
        </p>
        <Show when={props.tools}>
          <div class="mention-tools">
            <span class="mention-add">
              <Icon icon={Plus} />
            </span>
            <Icon icon={ALargeSmall} />
            <Icon icon={Smile} />
            <Icon icon={AtSign} />
            <i />
            <Icon icon={Video} />
          </div>
        </Show>
      </div>
      <div class="mention-menu">
        <small>Users</small>
        <For each={props.matches}>
          {(name, i) => (
            <span data-selected={i() === 0 ? "" : undefined}>
              <Face name={name} agent={i() === 0} />
              {name}
              <Show when={i() === 0}>
                <em class="agent-tag">Agent</em>
              </Show>
            </span>
          )}
        </For>
      </div>
    </div>
  );
}

/** Three issues' properties: a person owns each one and an agent works on it. */
export function Properties() {
  return (
    <div class="properties">
      <For each={properties}>
        {(issue) => (
          <div>
            <small>Properties</small>
            <span>
              <StatusIcon status={issue.status} />
              {issue.label}
            </span>
            <span>
              <Face name={issue.owner} />
              {issue.owner.split(" ")[0]}
            </span>
            <span class="properties-agent">
              <Face name={issue.agent} agent />
              {issue.agent}
            </span>
            <span class="muted">
              <Icon icon={Triangle} />
              Set estimate
            </span>
          </div>
        )}
      </For>
    </div>
  );
}

/** An issue's activity, one line of icons joined down the side. */
export function Activity() {
  return (
    <ol class="activity">
      <For each={activity}>
        {(row, i) => (
          <li>
            <Show
              when={row.status}
              fallback={
                <Show when={i() > 0} fallback={<Face name={row.who} />}>
                  <Icon icon={Link} />
                </Show>
              }
            >
              {(status) => <StatusIcon status={status()} />}
            </Show>
            <strong>{row.who}</strong> {row.did} <b>{row.what}</b>
            <Show when={row.to}>
              {" "}
              to <b>{row.to}</b>
            </Show>{" "}
            · {row.when}
          </li>
        )}
      </For>
    </ol>
  );
}

/** An agent's own page with the issues it is working on. */
export function Assigned() {
  return (
    <AppWindow
      class="assigned"
      title={
        <>
          <Mark size={16} />
          Tracklane Code <em class="agent-tag">Agent</em>
        </>
      }
    >
      <div class="assigned-tabs">
        <span class="pill" data-selected="">
          Assigned
        </span>
        <span class="pill muted">Created</span>
      </div>
      <div class="assigned-group">
        <StatusIcon status="progress" />
        In progress <span class="muted">{assigned.length}</span>
      </div>
      <For each={assigned}>
        {(issue) => (
          <div class="assigned-row">
            <Show
              when={issue.urgent}
              fallback={<Icon icon={SignalHigh} class="muted" />}
            >
              <b class="urgent">!</b>
            </Show>
            <span class="issue-id">{issue.id}</span>
            <StatusIcon status="progress" />
            {issue.title}
          </div>
        )}
      </For>
    </AppWindow>
  );
}

/** A reply to an agent, written on an issue in the light theme. */
export function Reply() {
  return (
    <div class="reply">
      <div class="reply-issue">
        <StatusIcon status="progress" />
        <span>TRK-498</span> Dimmed status cards
      </div>
      <div class="reply-box">
        <p>
          <span class="mention-query">@tracklane fix pls…</span>
        </p>
        <div>
          <Icon icon={Blocks} /> Skills <Icon icon={ChevronDown} />
          <Icon icon={Paperclip} class="reply-attach" />
          <span class="reply-send">
            <Icon icon={ArrowUp} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** The newest of a pile of notifications from an agent. */
export function Notice() {
  return (
    <CardStack class="notice" behind={2}>
      <span class="notice-face">
        <Mark size={36} />
        <Icon icon={Check} />
      </span>
      <strong>ENG-928 Update variable</strong>
      <span>
        Review agent approved the change <time>now</time>
      </span>
    </CardStack>
  );
}
