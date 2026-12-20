import { expect, test } from "./app";

test("PAYE: a higher salary raises take-home", async ({ app, page }) => {
  await app.open("paye");
  const before = await app.stat("Take-home / month");

  await (await app.field("Use profile salary and age")).click();
  await app.fill("Gross salary (€)", 90000);

  await expect.poll(() => app.stat("Take-home / month")).toBeGreaterThan(before);
  await expect(page.getByText("Profile: €70,000")).toHaveCount(0);
});

test("Compound: a bigger monthly contribution grows the final pot", async ({ app }) => {
  await app.open("compound");
  const before = await app.stat("Final balance");

  await app.fill("Monthly contribution (€)", 1000);

  await expect.poll(() => app.stat("Final balance")).toBeGreaterThan(before);
});

test("Mortgage: defaults pass, a dearer house fails the Central Bank rules", async ({ app, page }) => {
  await app.open("mortgage");
  await app.results();
  await expect(app.visible(page.getByText("Central Bank rules: pass"))).toBeVisible();
  expect(await app.stat("Your loan")).toBe(270000);

  await app.fill("Property price (€)", 400000);

  await app.results();
  await expect(app.visible(page.getByText("Central Bank rules: fail"))).toBeVisible();
});

test("Pension: a higher employee contribution saves more tax", async ({ app }) => {
  await app.open("pension");
  const before = await app.stat("Tax saved this year");

  await app.fill("Employee contribution", 10);

  await expect.poll(() => app.stat("Tax saved this year")).toBeGreaterThan(before);
});

test("My Future Fund: a higher salary puts more into the pot", async ({ app }) => {
  await app.open("autoenrol");
  const before = await app.stat("AE into pot");

  await (await app.field("Use profile salary and age")).click();
  await app.fill("Gross pay (€)", 90000);

  await expect.poll(() => app.stat("AE into pot")).toBeGreaterThan(before);
});

test("Net worth: a bigger current account raises net worth", async ({ app }) => {
  await app.open("networth");
  const before = await app.stat("Net worth");

  await app.fill("Current account amount", 25000);

  await expect.poll(() => app.stat("Net worth")).toBe(before + 20000);
});

test("Runway: more starting cash lasts more months", async ({ app }) => {
  await app.open("runway");
  const before = await app.stat("Months left");

  await app.fill("Starting cash (€)", 30000);

  await expect.poll(() => app.stat("Months left")).toBeGreaterThan(before);
});
