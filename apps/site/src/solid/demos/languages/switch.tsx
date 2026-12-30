import { SegmentedControl } from "@risinghq/ui/solid/choice";
import { DateField } from "@risinghq/ui/solid/date-field";
import { Pagination } from "@risinghq/ui/solid/pagination";
import { WordsProvider } from "@risinghq/ui/solid/words";
import { ENGLISH } from "@risinghq/ui/words";
import { SPANISH } from "@risinghq/ui/words/es";
import { createSignal } from "solid-js";

export default function Switch() {
  const [language, setLanguage] = createSignal("es");
  const spanish = () => language() === "es";
  return (
    <WordsProvider words={spanish() ? SPANISH : ENGLISH}>
      <div class="ui-stack">
        <SegmentedControl
          label="Language"
          value={language()}
          onValueChange={(next) => next && setLanguage(next)}
          options={[
            { value: "en", label: "English" },
            { value: "es", label: "Español" },
          ]}
        />
        <DateField
          label={spanish() ? "Fecha de entrega" : "Delivery date"}
          locale={language()}
        />
        <Pagination pageCount={4} defaultPage={2} />
      </div>
    </WordsProvider>
  );
}
