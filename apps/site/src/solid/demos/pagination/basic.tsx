import { Pagination } from "@risinghq/ui/solid/pagination";
import { createSignal } from "solid-js";

export default function Basic() {
  const [page, setPage] = createSignal(1);
  return (
    <div class="ui-stack">
      <Pagination pageCount={10} page={page()} onPageChange={setPage} />
      <p>Showing page {page()} of 10.</p>
    </div>
  );
}
