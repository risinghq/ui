import { Button } from "@risinghq/ui/solid/button";
import { RadioGroup } from "@risinghq/ui/solid/choice";
import { TextField, TextareaField } from "@risinghq/ui/solid/field";
import { Select } from "@risinghq/ui/solid/select";
import { Stepper } from "@risinghq/ui/solid/stepper";
import { Show, createSignal, flush } from "solid-js";

import { EVERY, FORMATS, REGIONS, TARGETS, graphOf, href } from "./data.ts";
import { Frame } from "./Frame.tsx";

import "./create.css";
import { createPipeline } from "./store.ts";

const START = {
  name: "",
  url: "",
  output: "pages",
  format: "Markdown",
  prompt: "",
  every: "Day",
  region: "iad",
  target: "Webhook",
  address: "",
};
type Draft = typeof START;
type Errors = Partial<Record<keyof Draft, string>>;

const ORDER = ["source", "output", "schedule", "delivery"];

const ADDRESS: Record<string, { label: string; placeholder: string }> = {
  Webhook: { label: "URL", placeholder: "https://example.com/hook" },
  Email: { label: "Email address", placeholder: "team@example.com" },
  Slack: { label: "Channel", placeholder: "#pricing" },
  "S3 bucket": { label: "Bucket", placeholder: "s3://my-pages" },
};

/** The address with its scheme, or nothing when it is no web address. */
function webAddress(text: string): string | undefined {
  const full = /^https?:\/\//.test(text) ? text : `https://${text}`;
  return URL.canParse(full) && new URL(full).hostname.includes(".")
    ? full
    : undefined;
}

function check(step: string, draft: Draft): Errors {
  const errors: Errors = {};
  if (step === "source") {
    if (!draft.name.trim()) errors.name = "Give the pipeline a name.";
    if (!webAddress(draft.url.trim()))
      errors.url = "Enter a web address, such as example.com/docs.";
  }
  if (step === "output" && draft.output === "data" && !draft.prompt.trim())
    errors.prompt = "Say what to pull out of each page.";
  if (step === "delivery" && !draft.address.trim())
    errors.address = "Say where to send the results.";
  return errors;
}

function build(draft: Draft): string {
  const data = draft.output === "data";
  return createPipeline({
    name: draft.name.trim(),
    summary: data
      ? `Pulls out ${draft.prompt.trim().replace(/\.$/, "")}.`
      : `Saves each page as ${draft.format}.`,
    region: draft.region,
    active: true,
    graph: graphOf(
      [
        ["when", "schedule", { every: draft.every }],
        ["crawl", "crawl", { url: webAddress(draft.url.trim())! }],
        data
          ? ["read", "extract", { prompt: draft.prompt.trim() }]
          : ["read", "scrape", { format: draft.format }],
        [
          "send",
          "send",
          { target: draft.target, address: draft.address.trim() },
        ],
      ],
      [
        ["when", "crawl"],
        ["crawl", "read"],
        ["read", "send"],
      ],
    ),
  });
}

export function Create() {
  const [draft, setDraft] = createSignal<Draft>(START);
  const [errors, setErrors] = createSignal<Errors>({});
  const [step, setStep] = createSignal(ORDER[0]!);
  let root!: HTMLDivElement;

  const set = (key: keyof Draft) => (value: string | null) => {
    setDraft((now) => ({ ...now, [key]: value ?? "" }));
    setErrors((now) => ({ ...now, [key]: undefined }));
  };
  // Shows what the open step still needs, and moves to the first of it.
  const passes = () => {
    const found = check(step(), draft());
    setErrors(found);
    if (!Object.keys(found).length) return true;
    flush();
    root.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return false;
  };

  return (
    <Frame
      place="pipelines"
      crumbs={[
        { label: "Pipelines", href: href.home },
        { label: "New pipeline", href: href.create },
      ]}
      title="New pipeline"
      summary="Answer four questions. You can change every step on the canvas later."
    >
      <div class="create" ref={(el) => (root = el)}>
        <Stepper
          label="New pipeline"
          value={step()}
          onValueChange={(next, details) => {
            if (!next) return;
            const forward = ORDER.indexOf(next) > ORDER.indexOf(step());
            if (forward && !passes()) details.cancel();
            else setStep(next);
          }}
          steps={[
            {
              value: "source",
              title: "Source",
              content: (
                <div class="create-fields">
                  <TextField
                    label="Name"
                    placeholder="Changelog digest"
                    value={draft().name}
                    onValueChange={set("name")}
                    error={errors().name}
                  />
                  <TextField
                    label="Start at"
                    description="It follows the links under this address."
                    placeholder="example.com/docs"
                    inputmode="url"
                    value={draft().url}
                    onValueChange={set("url")}
                    error={errors().url}
                  />
                </div>
              ),
            },
            {
              value: "output",
              title: "Output",
              content: (
                <div class="create-fields">
                  <RadioGroup
                    label="What do you want from each page?"
                    options={[
                      { value: "pages", label: "The whole page" },
                      { value: "data", label: "Certain facts, as JSON" },
                    ]}
                    value={draft().output}
                    onValueChange={set("output")}
                  />
                  <Show
                    when={draft().output === "data"}
                    fallback={
                      <Select
                        label="Return pages as"
                        options={FORMATS}
                        value={draft().format}
                        onValueChange={set("format")}
                      />
                    }
                  >
                    <TextareaField
                      label="What to pull out"
                      placeholder="The plan names and their monthly price"
                      value={draft().prompt}
                      onValueChange={set("prompt")}
                      error={errors().prompt}
                    />
                  </Show>
                </div>
              ),
            },
            {
              value: "schedule",
              title: "Schedule",
              content: (
                <div class="create-fields">
                  <Select
                    label="Run every"
                    options={EVERY}
                    value={draft().every}
                    onValueChange={set("every")}
                  />
                  <Select
                    label="Fetch from"
                    description="Pages see a visitor from this city."
                    options={REGIONS.map((r) => ({
                      value: r.id,
                      label: r.city,
                    }))}
                    value={draft().region}
                    onValueChange={set("region")}
                  />
                </div>
              ),
            },
            {
              value: "delivery",
              title: "Delivery",
              content: (
                <div class="create-fields">
                  <Select
                    label="Send results to"
                    options={TARGETS}
                    value={draft().target}
                    onValueChange={set("target")}
                  />
                  <TextField
                    label={ADDRESS[draft().target]!.label}
                    placeholder={ADDRESS[draft().target]!.placeholder}
                    value={draft().address}
                    onValueChange={set("address")}
                    error={errors().address}
                  />
                </div>
              ),
            },
          ]}
          finish={
            <Button
              variant="primary"
              onClick={() => {
                if (passes()) location.assign(href.pipeline(build(draft())));
              }}
            >
              Create pipeline
            </Button>
          }
        />
      </div>
    </Frame>
  );
}
