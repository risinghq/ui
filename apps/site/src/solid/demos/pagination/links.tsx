import { Pagination } from "@risinghq/ui/solid/pagination";

export default function Links() {
  return (
    <Pagination
      pageCount={24}
      defaultPage={12}
      getHref={(page) => `?page=${page}`}
    />
  );
}
