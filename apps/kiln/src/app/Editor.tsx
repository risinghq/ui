import { Button, LinkButton } from "@risinghq/ui/solid/button";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { EmptyState } from "@risinghq/ui/solid/elements";
import { TextField, TextareaField } from "@risinghq/ui/solid/field";
import {
  Flow,
  FlowAdd,
  FlowCanvas,
  FlowTools,
  type FlowNode,
} from "@risinghq/ui/solid/flow";
import { Icon } from "@risinghq/ui/solid/icon";
import { Select } from "@risinghq/ui/solid/select";
import { Panel, PanelButton } from "@risinghq/ui/solid/shell";
import { Check, LoaderCircle, PanelRight, Play } from "lucide";
import {
  For,
  Show,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";

import {
  KINDS,
  href,
  problems,
  reached,
  region,
  stepNode,
  waves,
  type Field,
  type Kind,
  type Pipeline,
  type Step,
} from "./data.ts";
import { Frame } from "./Frame.tsx";
import { KIND_ICON, RunStatus, shortTime } from "./marks.tsx";
import {
  addRun,
  pipeline,
  restored,
  runsOf,
  saveGraph,
  setActive,
} from "./store.ts";

import "./editor.css";

const STEP_MS = 700;
const kinds = Object.keys(KINDS) as Kind[];

type State = "running" | "done";

function StepBody(props: { node: FlowNode<Step>; state?: State }) {
  const step = () => props.node.data!;
  const summary = () => KINDS[step().kind].summary(step().config);
  return (
    <>
      <span class="step-name">
        <Icon icon={KIND_ICON[step().kind]} />
        <span>{props.node.label}</span>
        <Show when={props.state}>
          {(state) => (
            <span class="step-state" data-state={state()}>
              <Icon icon={state() === "done" ? Check : LoaderCircle} />
            </span>
          )}
        </Show>
      </span>
      <Show
        when={summary()}
        fallback={<span class="step-summary step-unset">Not set up</span>}
      >
        <span class="step-summary">{summary()}</span>
      </Show>
    </>
  );
}

function StepField(props: {
  field: Field;
  value: string;
  onChange: (value: string) => void;
}) {
  const shared = () => ({
    label: props.field.label,
    placeholder: props.field.placeholder,
  });
  return (
    <Show
      when={props.field.options}
      fallback={
        <Show
          when={props.field.long}
          fallback={
            <TextField
              {...shared()}
              value={props.value}
              onValueChange={props.onChange}
            />
          }
        >
          <TextareaField
            {...shared()}
            value={props.value}
            onValueChange={props.onChange}
          />
        </Show>
      }
    >
      {(options) => (
        <Select
          label={props.field.label}
          options={options()}
          value={props.value}
          onValueChange={(value) => value && props.onChange(value)}
        />
      )}
    </Show>
  );
}

/** The selected step's settings. */
function StepSettings(props: {
  pipeline: Pipeline;
  node: FlowNode<Step>;
  onRemove: () => void;
}) {
  const step = () => props.node.data!;
  const change = (next: Partial<FlowNode<Step>>) => {
    const { graph, slug } = props.pipeline;
    saveGraph(slug, {
      ...graph,
      nodes: graph.nodes.map((n) =>
        n.id === props.node.id ? { ...n, ...next } : n,
      ),
    });
  };
  const remove = () => {
    const { graph, slug } = props.pipeline;
    const { id } = props.node;
    props.onRemove();
    saveGraph(slug, {
      nodes: graph.nodes.filter((n) => n.id !== id),
      edges: graph.edges.filter((e) => e.from !== id && e.to !== id),
    });
  };
  return (
    <>
      <h2 tabindex="-1">{KINDS[step().kind].label} step</h2>
      <TextField
        label="Name"
        value={props.node.label ?? ""}
        onValueChange={(label) => change({ label })}
      />
      <For each={KINDS[step().kind].fields}>
        {(field) => (
          <StepField
            field={field}
            value={step().config[field.key] ?? ""}
            onChange={(value) =>
              change({
                data: {
                  ...step(),
                  config: { ...step().config, [field.key]: value },
                },
              })
            }
          />
        )}
      </For>
      <Button variant="danger" size="sm" onClick={remove}>
        Remove step
      </Button>
    </>
  );
}

/** What the panel shows while no step is selected. */
function Overview(props: { pipeline: Pipeline; onPick: (id: string) => void }) {
  const issues = createMemo(() => problems(props.pipeline.graph));
  const recent = createMemo(() => runsOf(props.pipeline.slug).slice(0, 5));
  return (
    <>
      <h2 tabindex="-1">Pipeline</h2>
      <Switch
        checked={props.pipeline.active}
        onCheckedChange={(on) => setActive(props.pipeline.slug, on)}
      >
        Run on schedule
      </Switch>
      <dl data-slot="description-list">
        <div>
          <dt>Region</dt>
          <dd>
            <a href={href.regions}>{region(props.pipeline.region).city}</a>
          </dd>
        </div>
      </dl>
      <Show when={issues().length}>
        <h3>Before it can run</h3>
        <ul class="editor-list">
          <For each={issues()}>
            {(issue) => (
              <li>
                <Show when={issue.id} fallback={issue.text}>
                  <button
                    type="button"
                    class="editor-problem"
                    onClick={() => props.onPick(issue.id)}
                  >
                    {issue.text}
                  </button>
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <h3>Recent runs</h3>
      <Show when={recent().length} fallback={<p>It has not run yet.</p>}>
        <ul class="editor-list">
          <For each={recent()}>
            {(run) => (
              <li class="editor-run">
                <RunStatus status={run.status} />
                <span>{shortTime(run.started)}</span>
              </li>
            )}
          </For>
        </ul>
        <a
          href={`${href.runs}?pipeline=${encodeURIComponent(props.pipeline.slug)}`}
        >
          All runs
        </a>
      </Show>
    </>
  );
}

/** A pipeline on its canvas, with the settings beside it. */
export function Editor(props: { slug: string }) {
  const current = createMemo(() => pipeline(props.slug));
  const [selected, setSelected] = createSignal<string[]>([]);
  const [states, setStates] = createSignal<Record<string, State>>({});
  const [running, setRunning] = createSignal(false);
  const [message, setMessage] = createSignal("");
  const step = createMemo(() =>
    selected().length === 1
      ? current()?.graph.nodes.find((n) => n.id === selected()[0])
      : undefined,
  );

  // The pressed button leaves with the panel's old content, so focus moves to
  // the new content's heading.
  const show = (ids: string[]) => {
    setSelected(ids);
    flush();
    document.querySelector<HTMLElement>(".editor-panel h2")?.focus();
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(timer));

  // A demo run: the steps light up in the order the connections give.
  const run = () => {
    const p = current();
    if (!p || running()) return;
    const [first] = problems(p.graph);
    if (first) {
      setMessage(`It cannot run yet. ${first.text}.`);
      if (first.id) setSelected([first.id]);
      return;
    }
    const goes = reached(p.graph);
    const order = waves(p.graph)
      .map((wave) => wave.filter((id) => goes.has(id)))
      .filter((wave) => wave.length);
    const started = new Date().toISOString();
    const next = (index: number) => {
      const past = order.slice(0, index).flat();
      setStates(
        Object.fromEntries([
          ...past.map((id) => [id, "done"]),
          ...(order[index] ?? []).map((id) => [id, "running"]),
        ]) as Record<string, State>,
      );
      if (index < order.length) {
        timer = setTimeout(() => next(index + 1), STEP_MS);
        return;
      }
      const pages = runsOf(p.slug).find((r) => r.pages)?.pages ?? 24;
      addRun({
        pipeline: p.slug,
        region: p.region,
        started,
        pages,
        seconds: Math.round(pages * 0.42) + 6,
        status: "done",
      });
      setRunning(false);
      setMessage(`Done. It fetched ${pages} pages.`);
    };
    setRunning(true);
    setMessage("Running…");
    next(0);
  };

  return (
    <Frame
      place="pipelines"
      crumbs={[
        { label: "Pipelines", href: href.home },
        {
          label: current()?.name ?? "Your pipeline",
          href: href.pipeline(props.slug),
        },
      ]}
      title={current()?.name ?? "Your pipeline"}
      summary={message() || current()?.summary}
      fill
      actions={
        <Show when={current()}>
          <PanelButton>
            <Icon icon={PanelRight} />
            Settings
          </PanelButton>
          <Button
            variant="primary"
            size="sm"
            aria-disabled={running() ? "true" : undefined}
            onClick={run}
          >
            <Icon icon={Play} />
            Run once
          </Button>
        </Show>
      }
      panel={
        <Show when={current()}>
          {(p) => (
            <Panel foldable aria-label="Settings" class="editor-panel">
              <Show
                when={step()}
                fallback={
                  <Overview pipeline={p()} onPick={(id) => show([id])} />
                }
              >
                {(node) => (
                  <StepSettings
                    pipeline={p()}
                    node={node()}
                    onRemove={() => show([])}
                  />
                )}
              </Show>
            </Panel>
          )}
        </Show>
      }
    >
      <div class="editor">
        <Show
          when={current()}
          fallback={
            <Show when={restored()}>
              <EmptyState
                title="No such pipeline"
                description="Pipelines you make are kept in the browser you made them in."
                actions={
                  <LinkButton href={href.home}>All pipelines</LinkButton>
                }
              />
            </Show>
          }
        >
          {(p) => (
            // The saved graph arrives after the page is live. A canvas made
            // anew then keeps undo from going back past it.
            <For each={[restored()]}>
              {() => (
                <Flow<Step>
                  label={`Steps of ${p().name}`}
                  value={p().graph}
                  onValueChange={(graph) => {
                    setStates({});
                    saveGraph(props.slug, graph);
                  }}
                  selected={selected()}
                  onSelectedChange={(ids) => setSelected(ids)}
                >
                  <FlowCanvas<Step>>
                    {(node) => (
                      <StepBody node={node()} state={states()[node().id]} />
                    )}
                  </FlowCanvas>
                  <FlowTools side="top" aria-label="Add a step">
                    <For each={kinds}>
                      {(kind) => (
                        <FlowAdd<Step>
                          aria-label={`Add ${KINDS[kind].label}`}
                          node={() => stepNode(kind)}
                        >
                          <Icon icon={KIND_ICON[kind]} />
                          {KINDS[kind].label}
                        </FlowAdd>
                      )}
                    </For>
                  </FlowTools>
                  <FlowTools />
                </Flow>
              )}
            </For>
          )}
        </Show>
      </div>
    </Frame>
  );
}

/** The editor for a pipeline the reader made, named in the query string. */
export function YourPipeline() {
  const [slug, setSlug] = createSignal("");
  onSettled(() => {
    setSlug(new URLSearchParams(location.search).get("id") ?? "");
  });
  return <Editor slug={slug()} />;
}
