import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger,
} from "@risinghq/ui/solid/accordion";

const Plus = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
    <path d="M8 3v10M3 8h10" />
  </svg>
);

export default function Parts() {
  return (
    <AccordionRoot
      defaultValue={["shipping"]}
      style={{ "--accordion-icon-turn": "45deg" }}
    >
      <AccordionItem value="shipping">
        <AccordionHeader>
          <AccordionTrigger icon={<Plus />}>
            How long does shipping take?
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Two to five working days.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionHeader>
          <AccordionTrigger icon={<Plus />}>
            Can I return an order?
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Within 30 days, unused.</AccordionPanel>
      </AccordionItem>
    </AccordionRoot>
  );
}
