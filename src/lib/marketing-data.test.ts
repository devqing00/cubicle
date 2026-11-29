import test from "node:test";
import assert from "node:assert/strict";
import {
  PRICING_TIERS,
  HOME_FAQS,
  EXTENDED_FAQS,
  computeTierPricing,
  computeStudyPlanEstimate,
  computeImmersionComparison,
  getSessionStageAtMinute,
  computeComparisonMetrics,
  formatNgn,
  filterFaqs,
  searchFaqs,
  validateQuickStartEmail,
  getLanguagePreset,
} from "./marketing-data";

test("formatNgn formats zero and positive Naira amounts cleanly", () => {
  assert.equal(formatNgn(0), "₦0");
  assert.equal(formatNgn(-500), "₦0");
  assert.equal(formatNgn(15000), "₦15,000");
  assert.equal(formatNgn(54000), "₦54,000");
});

test("computeTierPricing computes single and 10%-discounted 4-session packs accurately", () => {
  const trial = PRICING_TIERS.find((t) => t.id === "trial")!;
  const standard = PRICING_TIERS.find((t) => t.id === "standard")!;
  const intensive = PRICING_TIERS.find((t) => t.id === "intensive")!;

  assert.deepEqual(computeTierPricing(trial, "bundle"), {
    formattedPrice: "₦0",
    numericPrice: 0,
    subtitle: "30 min · First session",
    savingsLabel: null,
  });

  const singleStandard = computeTierPricing(standard, "single");
  assert.equal(singleStandard.formattedPrice, "₦15,000");
  assert.equal(singleStandard.numericPrice, 15000);
  assert.equal(singleStandard.savingsLabel, null);

  const bundleStandard = computeTierPricing(standard, "bundle");
  assert.equal(bundleStandard.numericPrice, 54000);
  assert.equal(bundleStandard.formattedPrice, "₦54,000");
  assert.equal(bundleStandard.savingsLabel, "Save ₦6,000");

  const bundleIntensive = computeTierPricing(intensive, "bundle");
  assert.equal(bundleIntensive.numericPrice, 90000);
  assert.equal(bundleIntensive.formattedPrice, "₦90,000");
  assert.equal(bundleIntensive.savingsLabel, "Save ₦10,000");
});

test("filterFaqs returns all or category-scoped items", () => {
  assert.equal(filterFaqs(HOME_FAQS, "all").length, HOME_FAQS.length);
  const policyOnly = filterFaqs(HOME_FAQS, "policy");
  assert.equal(policyOnly.length, 1);
  assert.equal(policyOnly[0].id, "reschedule");
});

test("searchFaqs filters by category and case-insensitive keyword", () => {
  const paystackMatches = searchFaqs(EXTENDED_FAQS, "all", "paystack");
  assert.equal(paystackMatches.length, 1);
  assert.equal(paystackMatches[0].id, "payment-methods");

  const scopedEmpty = searchFaqs(EXTENDED_FAQS, "policy", "paystack");
  assert.equal(scopedEmpty.length, 0);

  const blankQuery = searchFaqs(EXTENDED_FAQS, "booking", "   ");
  assert.equal(blankQuery.length, filterFaqs(EXTENDED_FAQS, "booking").length);
});

test("computeStudyPlanEstimate calculates monthly hours, totals, and 10% pack savings", () => {
  const twiceWeeklyStandard = computeStudyPlanEstimate("standard", 2);
  assert.equal(twiceWeeklyStandard.monthlySessions, 8);
  assert.equal(twiceWeeklyStandard.monthlyHours, 8);
  assert.equal(twiceWeeklyStandard.rawMonthlyNgn, 120000);
  assert.equal(twiceWeeklyStandard.discountedMonthlyNgn, 108000);
  assert.equal(twiceWeeklyStandard.monthlySavingsNgn, 12000);

  const onceWeeklyIntensive = computeStudyPlanEstimate("intensive", 1);
  assert.equal(onceWeeklyIntensive.monthlySessions, 4);
  assert.equal(onceWeeklyIntensive.monthlyHours, 6);
  assert.equal(onceWeeklyIntensive.discountedMonthlyNgn, 90000);
});

test("validateQuickStartEmail normalizes and validates emails", () => {
  const empty = validateQuickStartEmail("   ");
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const bad = validateQuickStartEmail("not-an-email");
  assert.equal(bad.valid, false);

  const good = validateQuickStartEmail("  Student@Cubicle.Com ");
  assert.equal(good.valid, true);
  assert.equal(good.normalized, "student@cubicle.com");
  assert.equal(good.error, null);
});

test("getLanguagePreset returns matching preset or falls back safely", () => {
  assert.equal(getLanguagePreset("fr").label, "French");
  assert.equal(getLanguagePreset("de").label, "German");
  assert.equal(getLanguagePreset("en").label, "English");
});

test("computeImmersionComparison clamps bounds and interpolates spoken volume", () => {
  const passive = computeImmersionComparison(-20);
  assert.equal(passive.clampedPercent, 0);
  assert.equal(passive.spokenRatioPercent, 8);
  assert.equal(passive.dominantMode, "Passive App");

  const hybrid = computeImmersionComparison(50);
  assert.equal(hybrid.dominantMode, "Hybrid Practice");
  assert.equal(hybrid.spokenRatioPercent, 41);

  const live = computeImmersionComparison(120);
  assert.equal(live.clampedPercent, 100);
  assert.equal(live.spokenRatioPercent, 74);
  assert.equal(live.monthlyWordsSpoken, 12800);
  assert.equal(live.dominantMode, "Live 1-on-1 Room");
});

test("getSessionStageAtMinute resolves all five 60-minute session phases cleanly", () => {
  assert.equal(getSessionStageAtMinute(0).id, "warmup");
  assert.equal(getSessionStageAtMinute(18).id, "dialogue");
  assert.equal(getSessionStageAtMinute(42).id, "recast");
  assert.equal(getSessionStageAtMinute(54).id, "pressure");
  assert.equal(getSessionStageAtMinute(60).id, "recap");
});

test("computeComparisonMetrics returns four distinct metrics for schools and apps", () => {
  const schools = computeComparisonMetrics("schools");
  const apps = computeComparisonMetrics("apps");

  assert.equal(schools.length, 4);
  assert.equal(apps.length, 4);
  assert.equal(schools[0].competitorDisplay, "6 min");
  assert.equal(apps[0].competitorDisplay, "0–3 min");
  assert.ok(schools.every((m) => m.cubicleFill > m.competitorFill));
  assert.ok(apps.every((m) => m.cubicleFill > m.competitorFill));
});
