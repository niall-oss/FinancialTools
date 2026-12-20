import { taxIeConfigValues } from "../irish-income-tax";
import { dropStaleStatutoryValues, META_SECTION, RULES_YEAR, RULES_YEAR_KEY } from "./rules-year";

export type ConfigValue = string | number | boolean;
export type ConfigSection = Record<string, ConfigValue>;
export type ConfigData = Record<string, ConfigSection>;

export type TaxMode = "none" | "deemed_disposal" | "cgt_on_exit" | "income_annual";

export const STORAGE_KEY = "financials-config-v1";

function compareTaxIeDefaults(): ConfigSection {
  return Object.fromEntries(
    Object.entries(taxIeConfigValues()).map(([key, value]) => [`compare_${key}`, value]),
  );
}

export const DEFAULTS: ConfigData = {
  [META_SECTION]: {
    [RULES_YEAR_KEY]: RULES_YEAR,
  },
  profile: {
    annual_salary: 70000,
    age: 30,
  },
  tax_ie: taxIeConfigValues(),
  compound: {
    initial_investment: 10000,
    monthly_contribution: 500,
    years: 30,
    annual_return_pct: 7.0,
    annual_fee_pct: 0.5,
    tax_mode: "deemed_disposal",
    deemed_disposal_rate_pct: 38,
    deemed_disposal_interval_years: 8,
    cgt_rate_pct: 33,
    income_tax_from_profile: true,
    income_tax_manual_rate_pct: 40,
    inflation_rate_pct: 2.5,
  },
  mortgage: {
    property_price: 300000,
    deposit_pct: 10,
    deposit_input_mode: "pct",
    deposit_amount: 30000,
    interest_rate_pct: 3.8,
    rate_schedule: "fixed|30|3.8",
    term_years: 30,
    buyer_type: "ftb",
    property_type: "new_build",
    use_green_mortgage: false,
    ber_rating: "B",
    green_discount_override_pct: -1,
    use_profile_salary: true,
    second_applicant_salary: 0,
    monthly_commitments: 0,
    assume_mpe: false,
    stress_test_enabled: true,
    is_bridging_loan: false,
    use_help_to_buy: false,
    htb_refund_estimate: 0,
    use_first_home_scheme: false,
    fhs_equity_pct: 10,
    solicitor_fee: 2000,
    valuation_fee: 200,
    include_survey: true,
    survey_fee: 400,
    mortgage_protection_monthly: 35,
    home_insurance_annual: 450,
    lpt_local_adjustment_pct: 0,
    overpayment_monthly: 0,
    overpayment_monthly_start_year: 1,
    overpayment_lump_sum: 0,
    overpayment_lump_sum_start_year: 1,
  },
  pension: {
    use_profile: true,
    annual_salary: 70000,
    age: 30,
    employment_type: "paye",
    tax_status: "single",
    other_income: 0,
    sportsperson: false,
    scheme_type: "occupational",
    employee_contrib_mode: "pct",
    employee_contrib_pct: 7,
    employee_contrib_amount: 4900,
    employer_contrib_mode: "pct",
    employer_contrib_pct: 7,
    employer_contrib_amount: 4900,
    existing_avc_annual: 0,
    brought_forward_unrelieved: 0,
    compare_bands: false,
    ...compareTaxIeDefaults(),
    extra_employee_pct: 5,
    current_fund: 0,
    years_to_contribute: 35,
    annual_return_pct: 6,
    annual_fee_pct: 0.5,
  },
  autoenrol: {
    use_profile: true,
    annual_salary: 70000,
    age: 30,
    employment_type: "paye",
    tax_status: "single",
    other_income: 0,
    enrolment_year: 2026,
    participation: "stay",
    has_payroll_pension: false,
    compare_scheme: "occupational",
    compare_preset: "match_ae",
    employee_contrib_mode: "pct",
    employee_contrib_pct: 1.5,
    employee_contrib_amount: 1050,
    employer_contrib_mode: "pct",
    employer_contrib_pct: 1.5,
    employer_contrib_amount: 1050,
    current_fund: 0,
    years_to_contribute: 35,
    annual_return_pct: 6,
    ae_annual_fee_pct: 0.04,
    alt_annual_fee_pct: 0.5,
    admin_fee_weekly: 0.55,
  },
  networth: {
    asset_groups: "Cash,Property,Pensions,Investments,Vehicles,Other",
    liability_groups: "Mortgage,Loans,Credit cards,Other",
    assets:
      "Cash|Current account|5000;Cash|Credit union|10000;Property|Home|400000;Pensions|Occupational pension|40000;Pensions|PRSA|0;Investments|ETFs|10000;Vehicles|Car|10000",
    liabilities: "Mortgage|Home loan|280000;Loans|Car loan|5000;Credit cards|Credit card|0",
  },
  runway: {
    cash: 15000,
    use_networth_cash: false,
    prsi_band: "5plus",
    after_jprb_ja: false,
    target_months: 6,
    horizon_months: 36,
    expense_groups: "Housing,Food,Transport,Utilities,Insurance,Debt,Childcare,Other",
    expenses:
      "Housing|Rent|1400|monthly|1;Food|Groceries|400|monthly|1;Food|Eating out|80|monthly|0;Transport|Leap / fuel|120|monthly|1;Utilities|Energy|140|monthly|1;Utilities|Broadband|50|monthly|1;Insurance|Car insurance|70|monthly|1;Debt|Car loan|180|monthly|1;Other|Phone|30|monthly|0",
    incomes: "",
  },
  paye: {
    use_profile: true,
    annual_salary: 70000,
    age: 30,
    tax_status: "single",
    other_income: 0,
    claim_rent: false,
    claim_age_credit: false,
    claim_home_carer: false,
    claim_incapacitated_child: false,
    medical_card: false,
    use_credit_override: false,
    credit_cert_total: 4000,
    employee_contrib_mode: "pct",
    employee_contrib_pct: 0,
    employee_contrib_amount: 0,
    flat_rate_expenses: 0,
    bik_health: 0,
    bik_other: 0,
    compare_enabled: false,
    compare_salary: 0,
    extra_bik_health: 0,
    extra_bik_other: 0,
    compare_employee_contrib_mode: "pct",
    compare_employee_contrib_pct: 0,
    compare_employee_pension: 0,
    compare_age: 0,
  },
};

export const PROFILE_KEYS = ["annual_salary", "age"] as const;

export const TAX_IE_KEYS = [
  "standard_rate_pct",
  "higher_rate_pct",
  "band_single",
  "band_spccc",
  "band_married_one",
  "band_married_two_base",
  "band_married_two_max_increase",
] as const;

export const COMPOUND_KEYS = [
  "initial_investment",
  "monthly_contribution",
  "years",
  "annual_return_pct",
  "annual_fee_pct",
  "tax_mode",
  "deemed_disposal_rate_pct",
  "deemed_disposal_interval_years",
  "cgt_rate_pct",
  "income_tax_from_profile",
  "income_tax_manual_rate_pct",
  "inflation_rate_pct",
] as const;

export const MORTGAGE_KEYS = [
  "property_price",
  "deposit_pct",
  "deposit_input_mode",
  "deposit_amount",
  "interest_rate_pct",
  "rate_schedule",
  "term_years",
  "buyer_type",
  "property_type",
  "use_green_mortgage",
  "ber_rating",
  "green_discount_override_pct",
  "use_profile_salary",
  "second_applicant_salary",
  "monthly_commitments",
  "assume_mpe",
  "stress_test_enabled",
  "is_bridging_loan",
  "use_help_to_buy",
  "htb_refund_estimate",
  "use_first_home_scheme",
  "fhs_equity_pct",
  "solicitor_fee",
  "valuation_fee",
  "include_survey",
  "survey_fee",
  "mortgage_protection_monthly",
  "home_insurance_annual",
  "lpt_local_adjustment_pct",
  "overpayment_monthly",
  "overpayment_monthly_start_year",
  "overpayment_lump_sum",
  "overpayment_lump_sum_start_year",
] as const;

export const PENSION_KEYS = [
  "use_profile",
  "annual_salary",
  "age",
  "employment_type",
  "tax_status",
  "other_income",
  "sportsperson",
  "scheme_type",
  "employee_contrib_mode",
  "employee_contrib_pct",
  "employee_contrib_amount",
  "employer_contrib_mode",
  "employer_contrib_pct",
  "employer_contrib_amount",
  "existing_avc_annual",
  "brought_forward_unrelieved",
  "compare_bands",
  "compare_standard_rate_pct",
  "compare_higher_rate_pct",
  "compare_band_single",
  "compare_band_spccc",
  "compare_band_married_one",
  "compare_band_married_two_base",
  "compare_band_married_two_max_increase",
  "extra_employee_pct",
  "current_fund",
  "years_to_contribute",
  "annual_return_pct",
  "annual_fee_pct",
] as const;

export const NETWORTH_KEYS = ["asset_groups", "liability_groups", "assets", "liabilities"] as const;

export const RUNWAY_KEYS = [
  "cash",
  "use_networth_cash",
  "prsi_band",
  "after_jprb_ja",
  "target_months",
  "horizon_months",
  "expense_groups",
  "expenses",
  "incomes",
] as const;

export const AUTOENROL_KEYS = [
  "use_profile",
  "annual_salary",
  "age",
  "employment_type",
  "tax_status",
  "other_income",
  "enrolment_year",
  "participation",
  "has_payroll_pension",
  "compare_scheme",
  "compare_preset",
  "employee_contrib_mode",
  "employee_contrib_pct",
  "employee_contrib_amount",
  "employer_contrib_mode",
  "employer_contrib_pct",
  "employer_contrib_amount",
  "current_fund",
  "years_to_contribute",
  "annual_return_pct",
  "ae_annual_fee_pct",
  "alt_annual_fee_pct",
  "admin_fee_weekly",
] as const;

export const PAYE_KEYS = [
  "use_profile",
  "annual_salary",
  "age",
  "tax_status",
  "other_income",
  "claim_rent",
  "claim_age_credit",
  "claim_home_carer",
  "claim_incapacitated_child",
  "medical_card",
  "use_credit_override",
  "credit_cert_total",
  "employee_contrib_mode",
  "employee_contrib_pct",
  "employee_contrib_amount",
  "flat_rate_expenses",
  "bik_health",
  "bik_other",
  "compare_enabled",
  "compare_salary",
  "extra_bik_health",
  "extra_bik_other",
  "compare_employee_contrib_mode",
  "compare_employee_contrib_pct",
  "compare_employee_pension",
  "compare_age",
] as const;

export function coerceConfigValue(raw: string): ConfigValue {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (lower === "true") return true;
  if (lower === "false") return false;
  const num = Number(trimmed);
  if (trimmed !== "" && !Number.isNaN(num)) return num;
  return trimmed;
}

export function mergeWithDefaults(parsed: ConfigData): ConfigData {
  const merged: ConfigData = structuredClone(DEFAULTS);
  for (const [section, values] of Object.entries(dropStaleStatutoryValues(parsed))) {
    merged[section] ??= {};
    for (const [key, value] of Object.entries(values)) {
      merged[section][key] = value;
    }
  }
  delete merged.profile?.tax_residency;
  delete merged.compound?.inflation_adjustment;
  return merged;
}
