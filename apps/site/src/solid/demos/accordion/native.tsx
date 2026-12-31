import "@risinghq/ui/theme/accordion.css";

export default function Native() {
  return (
    <div data-slot="accordion">
      <details data-slot="accordion-item" name="order" open>
        <summary data-slot="accordion-trigger">
          How long does shipping take?
        </summary>
        <div data-slot="accordion-panel">Two to five working days.</div>
      </details>
      <details data-slot="accordion-item" name="order">
        <summary data-slot="accordion-trigger">Can I return an order?</summary>
        <div data-slot="accordion-panel">Within 30 days, unused.</div>
      </details>
    </div>
  );
}
