/** Offers a file made in the page as a download. */
export function save(file: ArrayBuffer, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file]));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}
