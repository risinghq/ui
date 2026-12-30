<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/code.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { highlight } from "@risinghq/ui/highlight";

  import { omit, createMemo } from "../part.ts";
  import type { CodeProps } from "./shared.ts";

  import "@risinghq/ui/theme/code.css";

  const props: CodeProps = $props();

  const rest = omit(props, "code", "lang", "start", "marks");
  const lines = createMemo(() => highlight(props.code, props.lang ?? "text"));
</script>

<pre tabindex="0" {...rest} data-slot="code-block"><code
    data-slot="code"
    data-numbered={props.start === undefined ? undefined : ""}
    style:--code-start={(props.start ?? 1) - 1}
    >{#each lines() as line, index (line)}<span
        data-slot="code-line"
        data-mark={props.marks?.[index + 1]}
        >{#each line as token (token)}<span data-token={token.kind}
            >{token.text}</span
          >{/each}{"\n"}</span
      >{/each}</code
  ></pre>
