import type { AccordionItemData } from "@risinghq/ui/solid/disclosure";
import { Icon } from "@risinghq/ui/solid/icon";
import { CreditCard, Gift, Package, RotateCcw, Truck } from "lucide";

export const questions = (): AccordionItemData[] => [
  {
    value: "shipping",
    title: "How long does shipping take?",
    leading: <Icon icon={Truck} />,
    content:
      "Two to five working days. You get a link to follow the parcel as soon as it leaves our workshop.",
  },
  {
    value: "returns",
    title: "Can I return an order?",
    leading: <Icon icon={RotateCcw} />,
    content:
      "Yes, within 30 days and unused. We pay for the way back, and the money arrives in about a week.",
  },
  {
    value: "gift",
    title: "Can I send it as a gift?",
    leading: <Icon icon={Gift} />,
    content: "Add a note at checkout and we leave out the receipt.",
  },
  {
    value: "payment",
    title: "How can I pay?",
    leading: <Icon icon={CreditCard} />,
    content:
      "With any card, or by bank transfer for orders over 200. We charge you when the parcel leaves.",
  },
  {
    value: "packaging",
    title: "What is the packaging made of?",
    leading: <Icon icon={Package} />,
    content: "Recycled cardboard and paper tape. All of it goes in one bin.",
  },
];
