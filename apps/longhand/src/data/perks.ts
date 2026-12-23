/** What a member gets. `icon` is a 24-unit SVG path, drawn as a stroke. */
export type Perk = { label: string; text: string; icon: string };

export const perks: Perk[] = [
  {
    label: "Ad-free episodes",
    text: "Every episode of The Long Answer, with no ads.",
    icon: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  },
  {
    label: "Early access",
    text: "New episodes a week before they are public.",
    icon: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  },
  {
    label: "Edited transcripts",
    text: "Every transcript checked against the recording, with links to each source.",
    icon: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
  },
  {
    label: "Support the work",
    text: "Members pay for the essays everyone else reads for free.",
    icon: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  },
  {
    label: "Courses",
    text: "Short courses on reading, writing and deciding.",
    icon: "M3 9l9-5 9 5-9 5zM7 11v5c3 2 7 2 10 0v-5",
  },
  {
    label: "Monthly questions",
    text: "Ask anything in a members-only session once a month.",
    icon: "M4 5h16v11H9l-5 4zM9 9h6M9 12h4",
  },
  {
    label: "Members-only essays",
    text: "Longer pieces that never go in the newsletter.",
    icon: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  },
  {
    label: "Extras",
    text: "Reading lists, worksheets and the decision journal template.",
    icon: "M4 10h16v4H4zM6 14h12v7H6zM12 10v11M12 10c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1",
  },
];
