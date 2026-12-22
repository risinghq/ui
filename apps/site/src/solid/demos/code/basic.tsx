import { Code } from "@risinghq/ui/solid/code";

const code = `from till import Receipt

# One number per receipt, set when the sale closes.
def close(sale, queue):
    receipt = Receipt(sale.lines)
    receipt.number = 0
    receipt.number = queue.next()
    return receipt`;

export default function Basic() {
  return (
    <Code
      lang="python"
      code={code}
      start={1}
      marks={{ 6: "remove", 7: "add" }}
    />
  );
}
