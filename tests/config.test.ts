import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseConfig, serializeConfig } from "../src/core/config/parser";
import {
  dropStaleStatutoryValues,
  RULES_YEAR,
  savedRulesYear,
  STATUTORY_KEYS,
} from "../src/core/config/rules-year";
import { DEFAULTS, mergeWithDefaults } from "../src/core/config/schema";

describe("parseConfig", () => {
  it("reads sections, comments, and typed values", () => {
    const data = parseConfig(
      [
        "# header comment",
        "[profile]",
        "annual_salary=85000  # inline comment",
        "age=34",
        "",
        "[compound]",
        "tax_mode=deemed_disposal",
        "income_tax_from_profile=TRUE",
        "annual_return_pct=7.0",
      ].join("\n"),
    );

    expect(data).toEqual({
      profile: { annual_salary: 85000, age: 34 },
      compound: { tax_mode: "deemed_disposal", income_tax_from_profile: true, annual_return_pct: 7 },
    });
  });

  it("handles Windows line endings", () => {
    expect(parseConfig("[profile]\r\nage=40\r\n")).toEqual({ profile: { age: 40 } });
  });

  it("keeps # inside quotes and = inside values", () => {
    const data = parseConfig('[networth]\nnote="flat #2" # comment\nformula=a=b');
    expect(data.networth.note).toBe('"flat #2"');
    expect(data.networth.formula).toBe("a=b");
  });

  it("ignores keys before any section and lines without =", () => {
    expect(parseConfig("orphan=1\n[profile]\nnot a pair\nage=30")).toEqual({ profile: { age: 30 } });
  });

  it("keeps an empty value as an empty string", () => {
    expect(parseConfig("[runway]\nincomes=").runway.incomes).toBe("");
  });

  it("round-trips the defaults through serializeConfig", () => {
    expect(parseConfig(serializeConfig(DEFAULTS))).toEqual(DEFAULTS);
  });

  it("parses config/defaults.txt into every default section", () => {
    const text = fs.readFileSync(path.resolve(__dirname, "../config/defaults.txt"), "utf-8");
    const sections = Object.keys(parseConfig(text));
    for (const section of Object.keys(DEFAULTS)) {
      if (section === "meta") continue;
      expect(sections, section).toContain(section);
    }
  });
});

describe("rules year", () => {
  const stale = (): typeof DEFAULTS => ({
    meta: { rules_year: RULES_YEAR - 1 },
    profile: { annual_salary: 91000 },
    tax_ie: { band_single: 40000 },
    compound: { cgt_rate_pct: 30, years: 12 },
    pension: { compare_band_single: 40000, employee_contrib_pct: 9 },
    autoenrol: { admin_fee_weekly: 1, enrolment_year: 2025 },
  });

  it("treats a config without a stamp as 2026", () => {
    expect(savedRulesYear({ profile: { age: 30 } })).toBe(2026);
  });

  it("stamps merged configs with the current rules year", () => {
    expect(mergeWithDefaults({ profile: { age: 30 } }).meta.rules_year).toBe(RULES_YEAR);
  });

  it("replaces statutory values saved under an older year", () => {
    const merged = mergeWithDefaults(stale());
    for (const [section, keys] of Object.entries(STATUTORY_KEYS)) {
      for (const key of keys) {
        expect(merged[section][key], `${section}.${key}`).toBe(DEFAULTS[section][key]);
      }
    }
    expect(merged.meta.rules_year).toBe(RULES_YEAR);
  });

  it("keeps the user's own inputs from an older year", () => {
    const merged = mergeWithDefaults(stale());
    expect(merged.profile.annual_salary).toBe(91000);
    expect(merged.compound.years).toBe(12);
    expect(merged.pension.employee_contrib_pct).toBe(9);
    expect(merged.autoenrol.enrolment_year).toBe(2025);
  });

  it("keeps statutory edits made under the current year", () => {
    const current = { meta: { rules_year: RULES_YEAR }, tax_ie: { band_single: 50000 } };
    expect(mergeWithDefaults(current).tax_ie.band_single).toBe(50000);
  });

  it("does not modify its input", () => {
    const input = stale();
    dropStaleStatutoryValues(input);
    expect(input).toEqual(stale());
  });

  it("only lists statutory keys that exist in the defaults", () => {
    for (const [section, keys] of Object.entries(STATUTORY_KEYS)) {
      for (const key of keys) expect(DEFAULTS[section], `${section}.${key}`).toHaveProperty(key);
    }
  });
});
