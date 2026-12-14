import { TextField } from "@risinghq/ui/solid/field";
import { Dialog, DialogClose } from "@risinghq/ui/solid/overlay";

export default function Basic() {
  return (
    <Dialog
      trigger="Share"
      title="Share link"
      description="Anyone with this link can view the project."
      actions={<DialogClose data-variant="primary">Done</DialogClose>}
    >
      <TextField label="Link" readonly value="https://ui.rising.sh/p/q3" />
    </Dialog>
  );
}
