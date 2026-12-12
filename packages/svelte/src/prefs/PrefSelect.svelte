<!-- A select over one pref's values. It renders the server default, then
  follows the attributes on <html>, where the pre-paint script has already put
  the saved value. -->
<script lang="ts" generics="T extends string">
  import Select from "../select/Select.svelte";

  let {
    label,
    class: cls,
    values,
    read,
    write,
    fallback,
  }: {
    label: string;
    class: string;
    values: readonly T[];
    read: () => T;
    write: (value: T) => void;
    fallback: T;
  } = $props();

  let current = $state<T>();

  $effect(() => {
    current = read();
    const observer = new MutationObserver(() => {
      current = read();
    });
    observer.observe(document.documentElement, {
      attributeFilter: ["data-theme", "data-context"],
    });
    return () => observer.disconnect();
  });

  const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
</script>

<Select
  class={cls}
  aria-label={label}
  options={values.map((v) => ({ value: v, label: capital(v) }))}
  value={current ?? fallback}
  onValueChange={(value) => {
    const next = values.find((v) => v === value);
    if (next) write(next);
  }}
/>
