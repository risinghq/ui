import { LinkButton } from "@risinghq/ui/solid/button";
import { SiteHeader, SiteLogo } from "@risinghq/ui/solid/shell";

export function Header() {
  return (
    <SiteHeader
      logo={<SiteLogo href="/demo/">Weir</SiteLogo>}
      links={
        <>
          <li>
            <a href="#measure">Measure</a>
          </li>
          <li>
            <a href="#price">Price</a>
          </li>
          <li>
            <a href="#collect">Collect</a>
          </li>
          <li>
            <a href="#plans">Plans</a>
          </li>
        </>
      }
      actions={
        <LinkButton variant="primary" href="#plans">
          Start metering
        </LinkButton>
      }
    />
  );
}
