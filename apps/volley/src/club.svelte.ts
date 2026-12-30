// What the member has done and where they are. Every screen reads it.

import { STORIES } from "./content.ts";
import type { Place, SkillName } from "./content.ts";

class Club {
  place = $state<Place>("home");
  booking = $state(false);
  levels = $state<Record<SkillName, number>>({
    forehand: 4,
    serve: 5,
    footwork: 3,
  });
  /** The stroke the coach talks about: its tip, its card and its drill. */
  skill = $state<SkillName>("forehand");
  sessions = $state(0);
  saved = $state<SkillName[]>([]);
  /** Stays after it closes, since the view shows it on its way back. */
  story = $state("forehand");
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

  read = (story: string) => {
    this.story = story;
    this.reading = true;
  };

  closeStory = () => {
    this.reading = false;
  };

  nextStory = () => {
    const at = STORIES.findIndex(({ value }) => value === this.story);
    this.story = STORIES[(at + 1) % STORIES.length]!.value;
  };

  save = (skill: SkillName) => {
    this.saved = this.saved.includes(skill)
      ? this.saved.filter((one) => one !== skill)
      : [...this.saved, skill];
  };
}

export const club = new Club();
