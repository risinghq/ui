import { Status } from "@risinghq/ui/solid/elements";
import {
  Braces,
  Clock,
  FileText,
  Funnel,
  GitCompare,
  Globe,
  Send,
} from "lucide";

import { RUN_STATUS, type Run } from "./data.ts";

export const KIND_ICON = {
  schedule: Clock,
  crawl: Globe,
  scrape: FileText,
  filter: Funnel,
  extract: Braces,
  compare: GitCompare,
  send: Send,
};

const moment = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

/** A moment in UTC, such as "Dec 23, 08:56". */
export const shortTime = (iso: string) => moment.format(new Date(iso));

export function RunStatus(props: { status: Run["status"] }) {
  return (
    <Status tone={RUN_STATUS[props.status].tone}>
      {RUN_STATUS[props.status].label}
    </Status>
  );
}
