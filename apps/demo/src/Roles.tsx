import { Select } from "@risinghq/ui/solid/select";
import { For, Show, createSignal } from "solid-js";

import { places, roles, teams } from "./data/roles.ts";
import { to } from "./data/site.ts";

import "./roles.css";

const ANY_TEAM = "All teams";
const ANY_PLACE = "All places";

/** The open roles, grouped by team, filtered by team and place. */
export function Roles() {
  const [team, setTeam] = createSignal(ANY_TEAM);
  const [place, setPlace] = createSignal(ANY_PLACE);
  const groups = () =>
    teams
      .filter((name) => team() === ANY_TEAM || name === team())
      .map((name) => ({
        name,
        roles: roles.filter(
          (role) =>
            role.team === name &&
            (place() === ANY_PLACE || role.place === place()),
        ),
      }))
      .filter((group) => group.roles.length > 0);
  return (
    <div class="roles">
      <div class="roles-filter">
        <Select
          aria-label="Team"
          options={[ANY_TEAM, ...teams]}
          value={team()}
          onValueChange={(value) => setTeam(value ?? ANY_TEAM)}
        />
        <Select
          aria-label="Place"
          options={[ANY_PLACE, ...places]}
          value={place()}
          onValueChange={(value) => setPlace(value ?? ANY_PLACE)}
        />
      </div>
      <div class="roles-list" aria-live="polite">
        <Show
          when={groups().length > 0}
          fallback={<p>No open role matches. Try another team or place.</p>}
        >
          <For each={groups()}>
            {(group) => (
              <section>
                <h3 class="tag">{group.name}</h3>
                <ul>
                  <For each={group.roles}>
                    {(role) => (
                      <li>
                        <a class="frame" href={to(`/careers/${role.slug}/`)}>
                          <span>{role.title}</span>
                          <span class="tag">{role.place}</span>
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </section>
            )}
          </For>
        </Show>
      </div>
    </div>
  );
}
