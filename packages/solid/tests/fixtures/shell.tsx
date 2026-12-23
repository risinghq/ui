import "@risinghq/ui/theme/tokens.css";
import "@risinghq/ui/theme/base.css";
import "@risinghq/ui/theme/shell.css";
import { render } from "@solidjs/web";

import {
  AppShell,
  Main,
  Panel,
  PanelButton,
  Sidebar,
} from "../../src/shell.tsx";

render(
  () => (
    <AppShell>
      <Sidebar resizable>
        <a href="#main">Issues</a>
      </Sidebar>
      <Main id="main">
        <PanelButton>Settings</PanelButton>
      </Main>
      <Panel foldable aria-label="Settings">
        Labels
      </Panel>
    </AppShell>
  ),
  document.querySelector("#root")!,
);
