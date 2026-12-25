/**
 * Runs in the page: names a page whose sections nearly all set the heading at
 * the left and their content beside it. One such section reads well; a page of
 * them reads as a form, whatever the sections say.
 */
export function findRepeatedSections(): string[] {
  const MIN_REPEATS = 3;
  const MAX_SHARE = 0.5;
  const MIN_CONTENT_SHARE = 0.25;
  const ROW_SLACK_PX = 48;

  const headings = [...document.querySelectorAll("h2")].filter((heading) =>
    heading.checkVisibility({ visibilityProperty: true }),
  );

  /** The largest box that holds this heading and no other section's. */
  const sectionOf = (heading: Element) => {
    let section = heading;
    while (
      section.parentElement &&
      section.parentElement !== document.body &&
      section.parentElement.querySelectorAll("h1, h2").length === 1
    )
      section = section.parentElement;
    return section;
  };

  // The heading's box is as wide as its column, so measure its words.
  const wordsOf = (heading: Element) => {
    const range = document.createRange();
    range.selectNodeContents(heading);
    return range.getBoundingClientRect();
  };

  const hasContentBeside = (heading: Element) => {
    const words = wordsOf(heading);
    return [...sectionOf(heading).querySelectorAll("*")].some((el) => {
      const box = el.getBoundingClientRect();
      const startsBeside =
        box.left >= words.right &&
        box.top >= words.top - ROW_SLACK_PX &&
        box.top <= words.bottom + ROW_SLACK_PX;
      return (
        startsBeside &&
        box.width >= innerWidth * MIN_CONTENT_SHARE &&
        box.height > words.height
      );
    });
  };

  const repeats = headings.filter(hasContentBeside).length;
  if (repeats < MIN_REPEATS || repeats <= headings.length * MAX_SHARE)
    return [];

  return [
    `${repeats} of ${headings.length} sections set the heading at the left and the content beside it; keep one and give each other section its own shape`,
  ];
}
