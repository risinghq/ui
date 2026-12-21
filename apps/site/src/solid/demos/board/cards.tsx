import { Board, type BoardValue } from "@risinghq/ui/solid/board";
import { Badge } from "@risinghq/ui/solid/elements";
import { createSignal } from "solid-js";

const orders = [
  { value: "1042", label: "Order 1042", customer: "Ana Ríos", items: 3 },
  { value: "1043", label: "Order 1043", customer: "Luis Paz", items: 1 },
  { value: "1044", label: "Order 1044", customer: "Eva Soto", items: 6 },
];

export default function Cards() {
  const [value, setValue] = createSignal<BoardValue>({
    new: ["1043", "1044"],
    packing: ["1042"],
  });
  const [last, setLast] = createSignal("Move or open a card.");
  return (
    <>
      <Board
        label="Orders"
        columns={[
          { value: "new", label: "New" },
          { value: "packing", label: "Packing" },
          { value: "sent", label: "Sent" },
        ]}
        cards={orders}
        value={value()}
        onValueChange={(next, change) => {
          setValue(next);
          setLast(`${change.key}: ${change.from} to ${change.to}`);
        }}
        onCardOpen={(order) => setLast(`Opened ${order.label}`)}
      >
        {(order) => (
          <>
            <strong>{order().customer}</strong>
            <p>
              {order().label} <Badge>{order().items}</Badge>
            </p>
          </>
        )}
      </Board>
      <p>{last()}</p>
    </>
  );
}
