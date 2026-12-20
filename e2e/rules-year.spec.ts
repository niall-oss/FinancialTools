import { RULES_YEAR } from "../src/core/config/rules-year";
import { TAX_IE_2026 } from "../src/core/irish-income-tax";
import { expect, STORAGE_KEY, test } from "./app";

test("tax bands saved under an older rules year are replaced, the user's inputs kept", async ({
  app,
  page,
}) => {
  await app.open();
  const stale = [
    "[meta]",
    `rules_year=${RULES_YEAR - 1}`,
    "[profile]",
    "annual_salary=91000",
    "age=41",
    "[tax_ie]",
    "band_single=40000",
  ].join("\n");
  await page.evaluate(([key, text]) => localStorage.setItem(key, text), [STORAGE_KEY, stale]);

  await page.reload();
  await app.openProfile();

  await expect(app.visible(page.getByLabel("Annual salary (€)"))).toHaveValue("91000");
  await expect(app.visible(page.getByLabel("Age", { exact: true }))).toHaveValue("41");
  await app.visible(page.getByRole("button", { name: "Irish tax bands" })).click();
  await expect(app.visible(page.getByLabel("Single band (€)"))).toHaveValue(
    String(TAX_IE_2026.bandSingle),
  );

  const saved = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  expect(saved).toContain(`rules_year=${RULES_YEAR}`);
});
