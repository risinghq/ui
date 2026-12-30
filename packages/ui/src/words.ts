// Every word the kit's parts say on their own. An app sets its own with a
// WordsProvider; a label passed to one part still wins. The drawing tools,
// such as the canvas, take theirs as one `labels` object instead.

export const ENGLISH = {
  // What a control does
  start: "Start",
  next: "Next",
  back: "Back",
  finish: "Finish",
  confirm: "Confirm",
  cancel: "Cancel",
  undo: "Undo",
  close: "Close",
  dismiss: "Dismiss",
  notifications: "Notifications",
  copy: "Copy",
  show: "Show",
  send: "Send",
  stop: "Stop",
  search: "Search",
  retry: "Try again",
  actions: "Actions",
  markDone: "Mark as done",
  addReaction: "Add reaction",
  putPhotosBack: "Put the photos back",
  showPassword: "Show password",
  removeFile: (name: string): string => `Remove ${name}`,
  decrease: "Decrease",
  increase: "Increase",

  // How it went
  loading: "Loading",
  working: "Working",
  done: "Done",
  notDone: "Not done",
  failed: "Failed",
  cancelled: "Cancelled",
  copied: "Copied",
  notCopied: "Not copied",
  sending: "Sending",
  sent: "Sent",
  notSent: "Not sent",
  hidden: "Hidden",
  typing: "Typing",
  thinking: "Thinking…",

  // Choosing
  showOptions: "Show options",
  noOption: "No option matches.",
  noCommand: "No command matches.",
  noResults: "No results",
  chooseColor: "Choose color",
  pickFromScreen: "Pick from the screen",
  swatches: "Swatches",
  dropFiles: "Drop files here",
  browseFiles: "Browse files",
  filesAdded: (count: number): string =>
    count === 1 ? "1 file added" : `${count} files added`,
  filesRefused: (count: number): string =>
    count === 1 ? "1 file refused" : `${count} files refused`,
  fileRemoved: (name: string): string => `${name} removed`,
  chooseDate: "Choose date",
  chooseDates: "Choose dates",
  endDate: "End date",
  previousMonth: "Previous month",
  nextMonth: "Next month",

  // Steps, pages and slides
  step: (step: number, count: number): string => `Step ${step} of ${count}`,
  place: (at: number, count: number): string => `${at} of ${count}`,
  pages: "Pages",
  pagesOf: (label: string): string => `${label} pages`,
  previousPage: "Previous page",
  nextPage: "Next page",
  openPages: (left: number, count: number): string =>
    `Pages ${left} and ${left + 1} of ${count}`,
  previousPages: "Previous pages",
  nextPages: "Next pages",
  chooseSlide: (label: string): string => `Choose a slide in ${label}`,
  previousSlide: "Previous slide",
  nextSlide: "Next slide",

  // Tables and plans
  searchIn: (label: string): string => `Search ${label}`,
  nothingToShow: "Nothing to show.",
  noRows: (label: string): string => `0 ${label.toLowerCase()}`,
  range: (first: number, last: number, total: number): string =>
    `${first}–${last} of ${total}`,
  selected: (count: number): string => `${count} selected`,
  selectPage: "Select this page",
  selectRow: (id: string): string => `Select ${id}`,
  name: "Name",
  chart: "Chart",
  features: "Features",
  plan: "Plan",
  included: "Included",
  notIncluded: "Not included",

  // The frame of an app
  skipToContent: "Skip to content",
  main: "Main",
  menu: "Menu",
  tabs: "Tabs",
  breadcrumb: "Breadcrumb",
  onThisPage: "On this page",
  settings: "Settings",
  details: "Details",
  closePanel: "Close panel",
  resizePanel: "Resize panel",
  resizeSidebar: "Resize sidebar",
  collapseSidebar: "Collapse sidebar",
  resize: (label: string): string => `Resize ${label}`,
  nothingSelected: "Nothing selected",
  theme: "Theme",
  sizeContext: "Size context",
  toggleScheme: "Toggle colour scheme",
  pauseMotion: "Pause motion",

  // Sound and film
  listen: "Listen",
  play: (title: string): string => `Play ${title}`,
  playFrom: (time: string): string => `Play from ${time}`,
  seek: (title: string): string => `Seek ${title}`,
  pauseVideo: "Pause video",
  mute: "Mute",
  volume: "Volume",
  speed: "Speed",
  captions: "Captions",
  fullScreen: "Full screen",
  videoFailed: "The video did not load.",
};

export type Words = typeof ENGLISH;

/** `own` over `base`, read when a part asks, so a later choice of language
 * reaches the parts already on the page. */
export function wordsOver(
  base: Words,
  own: () => Partial<Words> | undefined,
): Words {
  return new Proxy(base, {
    get: (words, name) =>
      Reflect.get(own() ?? {}, name) ?? Reflect.get(words, name),
  });
}
