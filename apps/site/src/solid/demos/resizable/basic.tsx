import { Resizable } from "@risinghq/ui/solid/resizable";

export default function Basic() {
  return (
    <Resizable
      style={{ "block-size": "16rem" }}
      panels={[
        {
          value: "inbox",
          label: "Inbox",
          size: 35,
          min: 20,
          collapsible: true,
          content: <p>Three messages</p>,
        },
        {
          value: "message",
          label: "Message",
          min: 30,
          content: <p>Your order has shipped.</p>,
        },
      ]}
    />
  );
}
