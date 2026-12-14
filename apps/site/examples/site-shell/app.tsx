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
} from "@risinghq/ui/solid/shell";
import { render } from "@solidjs/web";

function App() {
  return (
    <Site>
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
          <a data-slot="button" data-variant="primary" data-size="sm" href="#">
            Sign up
          </a>
        }
      />
      <main>
        <section class="section">
          <div class="page stack" style={{ "--stack-gap": "var(--space-6)" }}>
            <h1>Invoices that send themselves</h1>
            <p class="lead">
              Acme drafts, sends and chases every invoice, so the month closes
              on time.
            </p>
            <div class="cluster">
              <a
                data-slot="button"
                data-variant="primary"
                data-size="lg"
                href="#"
              >
                Start free
              </a>
              <a
                data-slot="button"
                data-size="lg"
                data-variant="outline"
                href="#"
              >
                Talk to sales
              </a>
            </div>
          </div>
        </section>
        <section class="section">
          <div class="page">
            <SectionHeader title="Everything in one place" />
            <Bento>
              <BentoTile span={4} rows={2} class="tile">
                span 4, 2 rows
              </BentoTile>
              <BentoTile class="tile">2</BentoTile>
              <BentoTile class="tile">2</BentoTile>
              <BentoTile span={3} class="tile">
                span 3
              </BentoTile>
              <BentoTile span={3} class="tile">
                span 3
              </BentoTile>
            </Bento>
          </div>
        </section>
        <section class="section">
          <div class="page">
            <Columns count={3}>
              <div class="tile">Quote</div>
              <div class="tile">Quote</div>
              <div class="tile">Quote</div>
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
