import { Tree } from "@risinghq/ui/solid/tree";
import { createSignal } from "solid-js";

export default function Checkable() {
  const [checked, setChecked] = createSignal(["orders.read"]);
  return (
    <>
      <Tree
        label="Permissions"
        checkable
        defaultExpanded={["orders"]}
        checked={checked()}
        onCheckedChange={setChecked}
        items={[
          {
            value: "orders",
            label: "Orders",
            children: [
              { value: "orders.read", label: "View orders" },
              { value: "orders.refund", label: "Refund an order" },
            ],
          },
          {
            value: "products",
            label: "Products",
            children: [
              { value: "products.read", label: "View products" },
              { value: "products.edit", label: "Edit products" },
            ],
          },
        ]}
      />
      <p>{checked().join(", ") || "Nothing allowed"}</p>
    </>
  );
}
