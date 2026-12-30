import { LinkButton } from "@risinghq/ui/solid/button";
import {
  Bento,
  BentoTile,
  Columns,
  SectionHeader,
} from "@risinghq/ui/solid/layout";
import {
  FooterSection,
  Site,
  SiteFooter,
  SiteHeader,
  SiteLogo,
  SkipLink,
} from "@risinghq/ui/solid/shell";
import { render } from "@solidjs/web";

function App() {
  return (
    <Site>
      <SkipLink />
      <SiteHeader
        scroll="lift hide"
        logo={<SiteLogo href="#">Acme</SiteLogo>}
        links={
          <>
            <li>
              <a href="#">Product</a>
            </li>
            <li>
              <a href="#">Pricing</a>
            </li>
            <li>
              <a href="#">Customers</a>
            </li>
            <li>
              <a href="#">Docs</a>
            </li>
          </>
        }
        actions={
          <LinkButton variant="primary" size="sm" href="#">
            Sign up
          </LinkButton>
        }
      />
      <main id="main">
        <section class="ui-section">
          <div
            class="ui-page ui-stack"
            style={{ "--stack-gap": "var(--space-6)" }}
          >
            <h1>Invoices that send themselves</h1>
            <p class="ui-lead">
              Acme drafts, sends and chases every invoice, so the month closes
              on time.
            </p>
            <div class="ui-cluster">
              <LinkButton variant="primary" size="lg" href="#">
                Start free
              </LinkButton>
              <LinkButton size="lg" href="#">
                Talk to sales
              </LinkButton>
            </div>
          </div>
        </section>
        <section class="ui-section">
          <div class="ui-page">
            <SectionHeader title="Everything in one place" />
            <Bento>
              <BentoTile span={4} rows={2} class="ui-tile">
                span 4, 2 rows
              </BentoTile>
              <BentoTile class="ui-tile">2</BentoTile>
              <BentoTile class="ui-tile">2</BentoTile>
              <BentoTile span={3} class="ui-tile">
                span 3
              </BentoTile>
              <BentoTile span={3} class="ui-tile">
                span 3
              </BentoTile>
            </Bento>
          </div>
        </section>
        <section class="ui-section">
          <div class="ui-page">
            <Columns count={3}>
              <div class="ui-tile">Quote</div>
              <div class="ui-tile">Quote</div>
              <div class="ui-tile">Quote</div>
            </Columns>
          </div>
        </section>
      </main>
      <SiteFooter
        brand={
          <>
            <SiteLogo href="#">Acme</SiteLogo>
            <p>Invoicing for small teams.</p>
          </>
        }
        bottom={<span>© 2026 Acme</span>}
      >
        <FooterSection title="Product">
          <li>
            <a href="#">Pricing</a>
          </li>
          <li>
            <a href="#">Changelog</a>
          </li>
        </FooterSection>
        <FooterSection title="Company">
          <li>
            <a href="#">About</a>
          </li>
          <li>
            <a href="#">Careers</a>
          </li>
        </FooterSection>
        <FooterSection title="Legal">
          <li>
            <a href="#">Privacy</a>
          </li>
          <li>
            <a href="#">Terms</a>
          </li>
        </FooterSection>
      </SiteFooter>
    </Site>
  );
}

render(() => <App />, document.body);
