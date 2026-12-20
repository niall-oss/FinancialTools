import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, type Locator, type Page, test as base } from "@playwright/test";

const BUILT_PAGE = pathToFileURL(path.resolve(import.meta.dirname, "../dist/financials.html")).href;

export const STORAGE_KEY = "financials-config-v1";

export class App {
  readonly consoleErrors: string[] = [];

  constructor(readonly page: Page) {
    page.on("console", (message) => {
      if (message.type() === "error") this.consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => this.consoleErrors.push(error.message));
  }

  async open(route = ""): Promise<void> {
    await this.page.goto(`${BUILT_PAGE}#/${route}`);
    await expect(this.page.getByRole("banner")).toBeVisible();
  }

  visible(locator: Locator): Locator {
    return locator.filter({ visible: true });
  }

  /** Below the lg breakpoint a tool shows inputs and results on separate tabs. */
  private async showPane(name: "Inputs" | "Results"): Promise<void> {
    const tab = this.page.getByRole("tab", { name, exact: true });
    if (await tab.isVisible()) await tab.click();
  }

  async field(label: string): Promise<Locator> {
    await this.showPane("Inputs");
    return this.visible(this.page.getByLabel(label, { exact: true }));
  }

  async fill(label: string, value: number): Promise<void> {
    await (await this.field(label)).fill(String(value));
  }

  async choose(label: string, option: string): Promise<void> {
    await (await this.field(label)).click();
    await this.page.getByRole("option", { name: option, exact: true }).click();
  }

  async results(): Promise<Locator> {
    await this.showPane("Results");
    return this.page.locator("body");
  }

  async statText(label: string): Promise<string> {
    await this.showPane("Results");
    const card = this.visible(this.page.getByRole("group", { name: label, exact: true }));
    return (await card.locator('[data-slot="stat-value"]').innerText()).trim();
  }

  async stat(label: string): Promise<number> {
    const text = await this.statText(label);
    const value = Number(text.replace(/[−–]/g, "-").replace(/[^\d.-]/g, ""));
    expect(Number.isFinite(value), `${label} = "${text}"`).toBe(true);
    return value;
  }

  /** The profile lives in the home sidebar on desktop and in a sheet on phones. */
  async openProfile(): Promise<void> {
    const sheetButton = this.page.getByRole("button", { name: "Profile", exact: true });
    if (await sheetButton.isVisible()) await sheetButton.click();
  }
}

export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    const app = new App(page);
    await use(app);
    expect(app.consoleErrors, "console errors").toEqual([]);
  },
});

export { expect };
