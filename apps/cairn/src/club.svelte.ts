// What the member has done and where they are. Every screen reads it.

import { TODAY, TRAIL } from "./content.ts";
import type { Place, SkillName, Story } from "./content.ts";

type OpenStory = {
  /** The stories that `next` goes through. */
  stories: Story[];
  value: string;
};

class Club {
  place = $state<Place>("home");
  booking = $state(false);
  levels = $state<Record<SkillName, number>>({ climbing: 4, maps: 5, pace: 3 });
  /** The skill the guide talks about: its tip, its walk and its drill. */
  skill = $state<SkillName>("climbing");
  nights = $state(0);
  kept = $state<SkillName[]>([]);
  /** Stays after it closes, since the view shows it on its way back. */
  story = $state<OpenStory>({ stories: [TODAY], value: TODAY.value });
  reading = $state(false);

  passed = $derived(
    Object.values(this.levels).reduce((sum, level) => sum + level, 0),
  );

  go = (place: string) => {
    this.booking = false;
    this.place = place as Place;
  };

  pick = (skill: string) => {
    this.skill = skill as SkillName;
  };

  openToday = () => {
    this.story = { stories: [TODAY], value: TODAY.value };
    this.reading = true;
  };

  openTrail = () => {
    this.story = { stories: TRAIL, value: this.skill };
    this.reading = true;
  };

  closeStory = () => {
    this.reading = false;
  };

  /** The pile follows, so the story goes back into its own card. */
  nextStory = () => {
    const { stories, value } = this.story;
    const at = stories.findIndex((story) => story.value === value);
    const next = stories[(at + 1) % stories.length]!;
    this.story = { stories, value: next.value };
    this.pick(next.value);
  };

  keep = (skill: SkillName) => {
    this.kept = this.kept.includes(skill)
      ? this.kept.filter((one) => one !== skill)
      : [...this.kept, skill];
  };
}

export const club = new Club();
