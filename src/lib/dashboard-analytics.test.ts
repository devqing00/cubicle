import test from "node:test";
import assert from "node:assert/strict";
import {
  buildStudentSpeakingSeries,
  buildTutorRevenueSeries,
  computeStudentCohortBreakdown,
  computeStudentFluencyProfile,
  computeStudentMetrics,
  computeTutorMetrics,
  computeWeeklyAvailabilitySummary,
  createDemoStudentBookings,
  createDemoStudents,
  createDemoTutorBookings,
  formatNairaCompact,
  getBookingDurationHours,
  getBookingPriceNgn,
  type DashboardBooking,
} from "./dashboard-analytics";

test("tier duration and pricing helpers return accurate domain values", () => {
  assert.equal(getBookingDurationHours("trial"), 0.5);
  assert.equal(getBookingDurationHours("standard"), 1.0);
  assert.equal(getBookingDurationHours("intensive"), 1.5);

  assert.equal(getBookingPriceNgn("trial"), 5000);
  assert.equal(getBookingPriceNgn("standard"), 15000);
  assert.equal(getBookingPriceNgn("intensive"), 25000);
  assert.equal(formatNairaCompact(165000), "₦165k");
});

test("buildStudentSpeakingSeries returns 7 daily points for 7d and 6 buckets for 30d", () => {
  const fixedNow = new Date("2026-06-15T12:00:00.000Z");
  const sample: DashboardBooking[] = [
    {
      id: "1",
      studentId: "s1",
      reference: "REF-1",
      tier: "intensive",
      status: "completed",
      createdAt: "2026-06-15T09:00:00.000Z",
    },
    {
      id: "2",
      studentId: "s1",
      reference: "REF-2",
      tier: "standard",
      status: "paid",
      createdAt: "2026-06-13T10:00:00.000Z",
    },
    {
      id: "3",
      studentId: "s1",
      reference: "REF-3",
      tier: "trial",
      status: "cancelled",
      createdAt: "2026-06-15T11:00:00.000Z",
    },
  ];

  const series7d = buildStudentSpeakingSeries(sample, "7d", fixedNow);
  assert.equal(series7d.length, 7);
  const total7dHours = series7d.reduce((sum, p) => sum + p.hours, 0);
  assert.equal(total7dHours, 2.5); // cancelled booking excluded

  const series30d = buildStudentSpeakingSeries(sample, "30d", fixedNow);
  assert.equal(series30d.length, 6);
  const total30dHours = series30d.reduce((sum, p) => sum + p.hours, 0);
  assert.equal(total30dHours, 2.5);
});

test("computeStudentFluencyProfile produces 5 bounded axes and valid CEFR progression", () => {
  const demoBookings = createDemoStudentBookings();
  const profile = computeStudentFluencyProfile(demoBookings, "B2");

  assert.equal(profile.currentCefr, "B2");
  assert.equal(profile.nextCefr, "C1");
  assert.equal(profile.axes.length, 5);
  for (const axis of profile.axes) {
    assert.ok(axis.score >= 28 && axis.score <= 97, `Axis ${axis.id} score out of bounds`);
    assert.ok(axis.drillTitle.length > 0);
  }
});

test("computeStudentMetrics counts active, pending payment, and hours cleanly", () => {
  const demoBookings = createDemoStudentBookings();
  const metrics = computeStudentMetrics(demoBookings, {
    targetLanguage: "French",
    level: "B2",
  });

  assert.equal(metrics.upcomingCount, 3);
  assert.equal(metrics.pendingPaymentCount, 1);
  assert.equal(metrics.completedCount, 5);
  assert.ok(metrics.totalHours >= 7);
  assert.equal(metrics.activeTrackLabel, "French · B2");
});

test("computeTutorMetrics and buildTutorRevenueSeries calculate earnings, mix, and pending queue", () => {
  const tutorBookings = createDemoTutorBookings();
  const metrics = computeTutorMetrics(tutorBookings);

  assert.equal(metrics.pendingCount, 2);
  assert.equal(metrics.pendingQueueValue, 40000); // 25k + 15k
  assert.ok(metrics.totalEarnings > 0);
  assert.ok(metrics.hoursTaught > 0);
  assert.ok(metrics.activeStudents >= 5);
  assert.equal(metrics.tierMix.length, 3);

  const shareSum = metrics.tierMix.reduce((s, t) => s + t.sharePercent, 0);
  assert.ok(shareSum >= 98 && shareSum <= 102, `Expected tier mix shares near 100%, got ${shareSum}`);

  const rev7d = buildTutorRevenueSeries(tutorBookings, "7d");
  const rev30d = buildTutorRevenueSeries(tutorBookings, "30d");
  assert.equal(rev7d.length, 7);
  assert.equal(rev30d.length, 6);
  const sum30d = rev30d.reduce((s, p) => s + p.earnings, 0);
  assert.ok(sum30d >= rev7d.reduce((s, p) => s + p.earnings, 0));
});

test("computeWeeklyAvailabilitySummary aggregates daily teaching hours and slot capacity", () => {
  const summary = computeWeeklyAvailabilitySummary({
    1: { active: true, startTime: "09:00", endTime: "17:00" },
    2: { active: true, startTime: "09:00", endTime: "17:00" },
    3: { active: true, startTime: "10:00", endTime: "16:00" },
    4: { active: false, startTime: "09:00", endTime: "17:00" },
    5: { active: true, startTime: "09:00", endTime: "13:00" },
    6: { active: false, startTime: "09:00", endTime: "17:00" },
    0: { active: false, startTime: "09:00", endTime: "17:00" },
  });

  assert.equal(summary.dayBars.length, 7);
  assert.equal(summary.activeDaysCount, 4);
  assert.equal(summary.totalWeeklyHours, 26); // 8 + 8 + 6 + 4
  assert.equal(summary.estimatedMaxSessions, 20); // floor(26 / 1.25)
});

test("computeStudentCohortBreakdown ranks language tracks and sums near 100%", () => {
  const students = createDemoStudents();
  const breakdown = computeStudentCohortBreakdown(students);

  assert.equal(breakdown[0].language, "French");
  assert.equal(breakdown[0].count, 3);
  assert.equal(breakdown[0].percent, 50);
  const totalCount = breakdown.reduce((sum, b) => sum + b.count, 0);
  assert.equal(totalCount, students.length);
});
