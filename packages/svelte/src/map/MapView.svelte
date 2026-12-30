<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/map.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type MapController,
    MAP_LABELS,
    type MapOptions,
    mountMap,
  } from "@risinghq/ui/map";

  import { Close, Plus, Minus, Fit } from "../icons.ts";
  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    omit,
    ref,
    css,
    withBound,
  } from "../part.svelte.ts";
  import { KEYS, textOf, tint, type MapViewProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/map.css";

  let {
    selected: boundSelected = $bindable(),
    onSelectedChange: tellSelected,
    ...given
  }: MapViewProps = $props();
  const partProps = withBound<MapViewProps>(given, {
    selected: {
      get: () => boundSelected,
      set: (next) => (boundSelected = next),
      tell: () => tellSelected,
    },
  });

  const [root, setRoot] = createSignal<HTMLDivElement>();
  let controller: MapController | undefined;
  const popup = $props.id();
  const [own, setOwn] = createSignal<string | null>(
    untrack(() => partProps.defaultSelected) ?? null,
  );
  const open = () =>
    partProps.selected === undefined ? own() : partProps.selected;
  const words = createMemo(() => ({ ...MAP_LABELS, ...partProps.labels }));
  const spots = createMemo(() => [
    ...(partProps.areas ?? []).filter((area) => area.label !== undefined),
    ...(partProps.pins ?? []),
  ]);
  const item = createMemo(() => spots().find((spot) => spot.id === open()));

  const options = createMemo((): MapOptions => ({
    label: partProps.label,
    pins: partProps.pins,
    lines: partProps.lines,
    areas: partProps.areas,
    selected: open(),
    onSelect(id) {
      setOwn(id);
      partProps.onSelectedChange?.(id);
    },
    position: partProps.position,
    basemap: partProps.basemap,
    gestures: partProps.gestures,
    language: partProps.language,
    labels: words(),
    onReady: partProps.onReady,
  }));

  createEffect(options, (next) => controller?.update(next));
  createEffect(root, (element) => {
    if (!element) return;
    const mounted = mountMap(element, untrack(options));
    controller = mounted;
    return () => mounted.destroy();
  });
</script>

<div data-slot="map" {...omit(partProps, ...KEYS)} {@attach ref(setRoot)}>
  <div data-slot="map-canvas"></div>
  <div data-slot="map-spots" role="group" aria-label={partProps.label}>
    {#each spots() as spot (spot.id)}<button
        type="button"
        data-slot={"shape" in spot ? "map-area" : "map-pin"}
        data-spot={spot.id}
        data-text={textOf(spot) ? "" : undefined}
        aria-label={spot.label}
        aria-expanded={spot.id === open() ? "true" : "false"}
        aria-controls={spot.id === open() ? popup : undefined}
        style={css(tint(spot.color))}>{textOf(spot)}</button
      >{/each}
  </div>
  {#each item() ? [item()!] : [] as shown (shown.id)}<div
      id={popup}
      data-slot="map-popup"
      data-over={"shape" in shown ? "area" : "pin"}
      role="dialog"
      aria-label={shown.label}
      tabindex={-1}
    >
      {#if partProps.children != null}{@render partProps.children?.(
          shown,
        )}{:else}<p data-slot="map-popup-title">{shown.label}</p>
        {#if shown.detail}<p data-slot="map-popup-detail">
            {shown.detail}
          </p>{/if}{/if}<button
        type="button"
        data-slot="map-popup-close"
        aria-label={words().close}><Close></Close></button
      >
    </div>{/each}
  <div data-slot="map-tip" aria-hidden="true"></div>
  <div data-slot="map-tools">
    <button
      type="button"
      data-slot="map-tool"
      aria-label={words().zoomIn}
      onclick={() => controller?.zoomIn()}><Plus></Plus></button
    ><button
      type="button"
      data-slot="map-tool"
      aria-label={words().zoomOut}
      onclick={() => controller?.zoomOut()}><Minus></Minus></button
    ><button
      type="button"
      data-slot="map-tool"
      aria-label={words().fit}
      onclick={() => controller?.fit()}><Fit></Fit></button
    >
  </div>
  <p data-slot="map-failed">{words().failed}</p>
</div>
