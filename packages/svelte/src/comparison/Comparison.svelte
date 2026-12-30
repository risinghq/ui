<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/comparison.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Plans in columns and features in rows, grouped under headings.
-->
<script lang="ts">
  import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
  } from "@ui-sdk/svelte/tooltip";

  import { draw } from "../Draw.svelte";
  import { Close } from "../icons.ts";
  import { SectionHeader } from "../layout.ts";
  import { omit, createSignal } from "../part.ts";
  import { Select } from "../select.ts";
  import { useWords } from "../words.ts";
  import {
    type ComparisonCell,
    cellsOf,
    type ComparisonProps,
  } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/comparison.css";
  import "@risinghq/ui/theme/tooltip.css";

  const props: ComparisonProps = $props();

  const words = useWords();
  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "plans",
    "groups",
    "label",
    "pick",
    "included",
    "excluded",
  );
  const [picked, setPicked] = createSignal(0);
  const shown = (i: number) => (i === picked() ? "" : undefined);
  const label = () => props.label ?? words.features;
</script>

{#snippet cell(value: ComparisonCell)}{#if value === false}<span
      data-slot="comparison-no"
      ><Close></Close><span class="ui-visually-hidden"
        >{props.excluded ?? words.notIncluded}</span
      ></span
    >{:else}<span data-slot="comparison-yes"
      >{#if value === true}<span class="ui-visually-hidden"
          >{props.included ?? words.included}</span
        >{:else}<span>{@render draw(value)}</span>{/if}</span
    >{/if}{/snippet}
<section {...omit(rest, "children")} data-slot="comparison" class={props.class}>
  <div class="ui-page">
    {#if props.title}<SectionHeader
        title={props.title}
        description={props.description}
      ></SectionHeader>{/if}
    <table data-slot="comparison-table">
      <thead
        ><tr
          ><th scope="col"
            ><span data-slot="comparison-label">{label()}</span>
            <div data-slot="comparison-pick">
              <Select
                aria-label={props.pick ?? words.plan}
                options={props.plans}
                bind:value={() => props.plans[picked()], () => {}}
                onValueChange={(v) =>
                  setPicked(Math.max(0, props.plans.indexOf(v ?? "")))}
              ></Select>
            </div></th
          >{#each props.plans as plan, i}<th scope="col" data-shown={shown(i)}
              >{plan}</th
            >{/each}</tr
        ></thead
      >{#each props.groups as group (group)}<tbody
          >{#if group.title}<tr data-slot="comparison-group"
              ><th scope="colgroup" colspan={props.plans.length + 1}
                >{@render draw(group.title)}</th
              ></tr
            >{/if}{#each group.rows as row (row)}<tr
              ><th scope="row"
                >{#if row.about}<Tooltip
                    ><TooltipTrigger data-bare=""
                      >{@render draw(row.label)}</TooltipTrigger
                    ><TooltipContent>{@render draw(row.about)}</TooltipContent
                    ></Tooltip
                  >{:else}{@render draw(row.label)}{/if}{#if row.tag}<span
                    data-slot="badge">{@render draw(row.tag)}</span
                  >{/if}</th
              >{#each cellsOf(row, props.plans.length) as value, i (value)}<td
                  data-shown={shown(i)}>{@render cell(value)}</td
                >{/each}</tr
            >{/each}</tbody
        >{/each}
    </table>
  </div>
</section>
