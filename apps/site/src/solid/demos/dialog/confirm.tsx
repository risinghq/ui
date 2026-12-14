import { Dialog, DialogClose } from "@risinghq/ui/solid/overlay";

export default function Confirm() {
  return (
    <Dialog
      trigger="Delete project"
      variant="danger"
      title="Delete this project?"
      description="Its pages and history go with it. This cannot be undone."
      actions={
        <>
          <DialogClose>Cancel</DialogClose>
          <DialogClose data-variant="danger">Delete</DialogClose>
        </>
      }
    />
  );
}
