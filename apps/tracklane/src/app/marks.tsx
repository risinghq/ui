import { Avatar } from "@risinghq/ui/solid/avatar";
import { Icon, type IconNode } from "@risinghq/ui/solid/icon";

import "./marks.css";
import {
  Circle,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CircleDotDashed,
  Ellipsis,
  OctagonAlert,
  SignalHigh,
  SignalLow,
  SignalMedium,
} from "lucide";
import { Show } from "solid-js";

import {
  member,
  priorityLabel,
  statusLabel,
  type Priority,
  type Status,
} from "./data.ts";

const STATUS_ICON: Record<Status, IconNode> = {
  backlog: CircleDashed,
  todo: Circle,
  progress: CircleDotDashed,
  review: CircleDot,
  done: CircleCheck,
};

const PRIORITY_ICON: Record<Priority, IconNode> = {
  urgent: OctagonAlert,
  high: SignalHigh,
  medium: SignalMedium,
  low: SignalLow,
  none: Ellipsis,
};

/** A status's icon, tinted by `data-status`. Named for assistive technology. */
export function StatusMark(props: { status: Status }) {
  return (
    <Icon
      icon={STATUS_ICON[props.status]}
      class="mark"
      data-status={props.status}
      label={statusLabel(props.status)}
    />
  );
}

export function PriorityMark(props: { priority: Priority }) {
  return (
    <Icon
      icon={PRIORITY_ICON[props.priority]}
      class="mark"
      data-priority={props.priority}
      label={priorityLabel(props.priority)}
    />
  );
}

/** The assignee's avatar, or a dashed ring for nobody. */
export function Assignee(props: { id: string | undefined }) {
  return (
    <Show
      when={member(props.id)}
      fallback={<Icon icon={CircleDashed} class="mark" label="No assignee" />}
    >
      {(person) => <Avatar name={person().name} size="sm" />}
    </Show>
  );
}
