// The snippet fragments are plain HTML, so the page wires their copy buttons;
// the Solid Snippet component carries its own.
for (const button of document.querySelectorAll<HTMLButtonElement>(
  '[data-slot="snippet"] > button',
)) {
  button.addEventListener("click", async () => {
    const code = button.parentElement?.querySelector("code")?.textContent;
    if (!code) return;
    await navigator.clipboard.writeText(code);
    button.textContent = "Copied";
    setTimeout(() => (button.textContent = "Copy"), 1500);
  });
}
