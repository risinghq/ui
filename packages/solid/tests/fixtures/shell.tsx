import "@risinghq/ui/theme/tokens.css";
import "@risinghq/ui/theme/base.css";
import "@risinghq/ui/theme/shell.css";
import { render } from "@solidjs/web";

import { AppShell, Main, Sidebar } from "../../src/shell.tsx";

render(
  () => (
    <AppShell>
      <Sidebar resizable>
        <a href="#main">Issues</a>
      </Sidebar>
      <Main id="main">Issues</Main>
    </AppShell>
  ),
  document.querySelector("#root")!,
);
