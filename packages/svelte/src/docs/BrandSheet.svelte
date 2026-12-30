<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The page's brand drawn from its tokens: colour, type, shape, surfaces,
controls, motion and spacing. It reads the cascade where it is placed, so a
project that mounts it shows its own tokens.
-->
<script lang="ts">
  import BrandRow from "./BrandRow.svelte";
  import Eases from "./Eases.svelte";
  import Radii from "./Radii.svelte";
  import Scales from "./Scales.svelte";
  import { BRAND_ROLES } from "./shared.ts";
  import SpaceSteps from "./SpaceSteps.svelte";
  import SurfaceTiles from "./SurfaceTiles.svelte";
  import Swatches from "./Swatches.svelte";
  import TypeRoles from "./TypeRoles.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";
</script>

<div class="ui-brand-sheet">
  <BrandRow title="Colour"
    ><Swatches roles={BRAND_ROLES}></Swatches><Scales></Scales></BrandRow
  ><BrandRow title="Type"><TypeRoles></TypeRoles></BrandRow><BrandRow
    title="Shape"><Radii></Radii></BrandRow
  ><BrandRow title="Surfaces"><SurfaceTiles></SurfaceTiles></BrandRow><BrandRow
    title="Controls"
    ><div class="ui-brand-controls" inert>
      <div class="ui-cluster">
        <button data-slot="button" data-variant="primary">Save</button><button
          data-slot="button">Cancel</button
        ><button data-slot="button" data-variant="outline">Export</button
        ><button data-slot="button" data-variant="ghost">Skip</button><button
          data-slot="button"
          data-variant="danger">Delete</button
        >
      </div>
      <div class="ui-cluster">
        <button data-slot="button" data-size="sm">Small</button><button
          data-slot="button">Default</button
        ><button data-slot="button" data-size="lg">Large</button>
      </div>
      <div class="ui-cluster">
        <input data-slot="input" placeholder="Search invoices" /><span
          data-slot="checkbox"
          data-checked=""
          ><span data-slot="checkbox-indicator" data-checked=""></span></span
        ><span data-slot="switch" data-checked=""
          ><span data-slot="switch-thumb" data-checked=""></span></span
        >
      </div>
      <div data-slot="tabs-list">
        <button data-slot="tabs-tab" data-selected="">Overview</button><button
          data-slot="tabs-tab">Activity</button
        ><button data-slot="tabs-tab">Settings</button>
      </div>
      <ul class="ui-brand-nav">
        <li aria-current="page">Invoices</li>
        <li>Customers</li>
      </ul>
      <div class="ui-cluster">
        <span data-slot="badge">Draft</span><span
          data-slot="badge"
          data-tone="accent">New</span
        ><span data-slot="badge" data-tone="success">Paid</span><span
          data-slot="badge"
          data-tone="warning">Overdue</span
        ><span data-slot="badge" data-tone="danger">Failed</span>
      </div>
    </div></BrandRow
  ><BrandRow title="Motion"><Eases></Eases></BrandRow><BrandRow title="Spacing"
    ><SpaceSteps></SpaceSteps></BrandRow
  >
</div>
