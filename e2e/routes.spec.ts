import { expect, test } from "./app";

const TOOLS = {
  paye: "PAYE take-home",
  compound: "Compound calculator",
  mortgage: "Irish mortgage calculator",
  pension: "Pension tax relief",
  autoenrol: "My Future Fund",
  networth: "Net worth snapshot",
  runway: "Emergency fund runway",
};

test("home lists every tool", async ({ app, page }) => {
  await app.open();
  for (const title of Object.values(TOOLS)) {
    await expect(app.visible(page.getByText(title, { exact: true }))).toBeVisible();
  }
});

test("stamps a release version or dev, never blank", async ({ app, page }) => {
  await app.open();
  await expect(page.getByRole("banner").getByText(/^(dev|v\d+)$/)).toBeAttached();
});

for (const [id, title] of Object.entries(TOOLS)) {
  test(`${id} calculator renders`, async ({ app, page }) => {
    await app.open(id);
    await expect(app.visible(page.getByRole("heading", { level: 1, name: title }))).toBeVisible();
    await app.results();
    await expect(app.visible(page.getByRole("group")).first()).toBeVisible();
  });

  test(`${id} learn page renders`, async ({ app, page }) => {
    await app.open(`learn/${id}`);
    await expect(page.getByText("Official sources")).toBeVisible();
  });
}
