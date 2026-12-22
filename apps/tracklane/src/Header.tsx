import { LinkButton } from "@risinghq/ui/solid/button";
import { SiteHeader, SiteLogo } from "@risinghq/ui/solid/shell";

import { changelogHref } from "./data/changelog.ts";
import { href } from "./data/plans.ts";
import { Mark } from "./Mark.tsx";

export function Header(props: { path: string }) {
  const current = (link: string) => (props.path === link ? "page" : undefined);

  return (
    <SiteHeader
      position="static"
      align="end"
      logo={
        <SiteLogo href={href.home}>
          <Mark />
          Tracklane
        </SiteLogo>
      }
      links={
        <>
          <li>
            <a href={href.agents} aria-current={current(href.agents)}>
              Agents
            </a>
          </li>
          <li>
            <a href={href.pricing} aria-current={current(href.pricing)}>
              Pricing
            </a>
          </li>
          <li>
            <a
              href={changelogHref()}
              aria-current={
                props.path.startsWith(changelogHref()) ? "page" : undefined
              }
            >
              Changelog
            </a>
          </li>
          <li data-fold="only">
            <a href={href.login}>Log in</a>
          </li>
        </>
      }
      actions={
        <>
          <LinkButton
            data-fold="hide"
            variant="ghost"
            size="sm"
            href={href.login}
          >
            Log in
          </LinkButton>
          <LinkButton variant="primary" size="sm" href={href.signup}>
            Sign up
          </LinkButton>
        </>
      }
    />
  );
}
