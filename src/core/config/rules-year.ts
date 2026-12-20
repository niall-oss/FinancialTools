import { taxIeConfigValues } from "../irish-income-tax";
import type { ConfigData } from "./schema";

/** Tax year whose statutory rates ship as defaults. Bump it with the Budget update. */
export const RULES_YEAR = 2026;

/** Configs saved before the year was stamped were all made under 2026 rules. */
const UNSTAMPED_RULES_YEAR = 2026;

export const META_SECTION = "meta";
export const RULES_YEAR_KEY = "rules_year";

const TAX_IE_CONFIG_KEYS = Object.keys(taxIeConfigValues());

/**
 * Values set by the State rather than the user. Saved copies are dropped when a
 * newer rules year ships, so the merge falls back to the current defaults.
 */
export const STATUTORY_KEYS: Readonly<Record<string, readonly string[]>> = {
  tax_ie: TAX_IE_CONFIG_KEYS,
  compound: ["deemed_disposal_rate_pct", "deemed_disposal_interval_years", "cgt_rate_pct"],
  pension: TAX_IE_CONFIG_KEYS.map((key) => `compare_${key}`),
  autoenrol: ["ae_annual_fee_pct", "admin_fee_weekly"],
};

export function savedRulesYear(data: ConfigData): number {
  const year = data[META_SECTION]?.[RULES_YEAR_KEY];
  return typeof year === "number" && Number.isInteger(year) ? year : UNSTAMPED_RULES_YEAR;
}

/** Drops statutory values saved under an older rules year and stamps the current one. */
export function dropStaleStatutoryValues(data: ConfigData): ConfigData {
  if (savedRulesYear(data) >= RULES_YEAR) return data;

  const fresh: ConfigData = structuredClone(data);
  for (const [section, keys] of Object.entries(STATUTORY_KEYS)) {
    for (const key of keys) delete fresh[section]?.[key];
  }
  fresh[META_SECTION] = { ...fresh[META_SECTION], [RULES_YEAR_KEY]: RULES_YEAR };
  return fresh;
}
