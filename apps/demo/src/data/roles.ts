export type Role = {
  slug: string;
  title: string;
  team: "Engineering" | "Data" | "Commercial" | "Operations";
  place: "Remote" | "Portland, OR";
  about: string;
  work: string[];
  you: string[];
};

export const roles: Role[] = [
  {
    slug: "matching-engineer",
    title: "Backend engineer, matching",
    team: "Engineering",
    place: "Remote",
    about:
      "You own the service that turns a raw card line into a business. It answers while a customer waits at a till, so speed and being right count the same.",
    work: [
      "Keep the median answer under 40 milliseconds as traffic grows",
      "Add new signals to a match without slowing the old ones",
      "Trace a wrong answer back to the record that caused it",
    ],
    you: [
      "You have run a service that other companies depend on",
      "You measure before you tune",
      "You write so that the next person can follow",
    ],
  },
  {
    slug: "platform-engineer",
    title: "Platform engineer",
    team: "Engineering",
    place: "Portland, OR",
    about:
      "You build the ground the other teams stand on: deploys, storage, and the tools that tell us what is going on.",
    work: [
      "Make a deploy boring and a rollback faster than a deploy",
      "Run our regions so that losing one is a quiet event",
      "Give each team the numbers it needs without asking you",
    ],
    you: [
      "You have been on call and improved what woke you",
      "You prefer removing a system to adding one",
      "You enjoy helping other engineers move",
    ],
  },
  {
    slug: "data-scientist",
    title: "Data scientist, merchants",
    team: "Data",
    place: "Remote",
    about:
      "Forty million merchants open, move, rename and close. You find out how we know, and how sure we are.",
    work: [
      "Score how certain each match is, and prove the score means it",
      "Find the kinds of merchant we get wrong and say why",
      "Decide with engineers which signal is worth its cost",
    ],
    you: [
      "You check the data before you trust the model",
      "You can explain a result to someone in support",
      "You have shipped work that ran without you",
    ],
  },
  {
    slug: "data-analyst",
    title: "Data quality analyst",
    team: "Data",
    place: "Portland, OR",
    about:
      "You read the charges nobody can name and work out what they are. What you learn becomes a rule for the next million.",
    work: [
      "Review the hardest charges and settle them with evidence",
      "Turn a pattern you see into a check that runs daily",
      "Answer customers who think we got one wrong",
    ],
    you: [
      "You notice when one row is odd",
      "You are at home in SQL",
      "You like a good mystery and an early lunch",
    ],
  },
  {
    slug: "account-lead",
    title: "Account lead, banks",
    team: "Commercial",
    place: "Portland, OR",
    about:
      "You look after the banks that use us, from the first pilot to the third year.",
    work: [
      "Run a pilot that ends with a number both sides trust",
      "Bring what banks ask for back to the people who build it",
      "Know each customer's next year as well as this one",
    ],
    you: [
      "You have worked with banks and know their pace",
      "You can read an API reply without help",
      "You say no early and kindly",
    ],
  },
  {
    slug: "solutions-engineer",
    title: "Solutions engineer",
    team: "Commercial",
    place: "Remote",
    about:
      "You sit between a customer's code and ours until theirs works. Then you make sure the next customer needs you less.",
    work: [
      "Help a team send its first charge on the first day",
      "Write the sample that answers a question for good",
      "Find the rough parts of the API and get them fixed",
    ],
    you: [
      "You write code and like talking about it",
      "You stay calm in somebody else's logs",
      "You follow up without being asked",
    ],
  },
  {
    slug: "security-lead",
    title: "Security and compliance lead",
    team: "Operations",
    place: "Remote",
    about:
      "Banks send us data because they trust us with it. You keep that true, and you make it easy to show.",
    work: [
      "Own our audits from plan to report",
      "Shape how we store less, and for less time",
      "Answer a bank's security review in days",
    ],
    you: [
      "You have led an audit and improved it the next year",
      "You explain a risk without raising your voice",
      "You would rather fix a cause than write a policy",
    ],
  },
];

export const teams = ["Engineering", "Data", "Commercial", "Operations"];
export const places = ["Remote", "Portland, OR"];
