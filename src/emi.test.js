import test from "node:test";
import assert from "node:assert/strict";
import {
  buildYearlySchedule,
  calculateEMI,
  validateEMIInputs,
} from "./emi.js";

test("calculates EMI, total interest and total payment", () => {
  const result = calculateEMI({
    principal: 100000,
    annualRatePercent: 12,
    months: 12,
  });

  assert.equal(result.months, 12);
  assert.equal(result.monthlyEMI.toFixed(2), "8884.88");
  assert.equal(result.totalInterest.toFixed(2), "6618.55");
  assert.equal(result.totalPayment.toFixed(2), "106618.55");
});

test("handles a zero interest rate without dividing by zero", () => {
  const result = calculateEMI({
    principal: 120000,
    annualRatePercent: 0,
    months: 12,
  });

  assert.equal(result.monthlyEMI, 10000);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPayment, 120000);
});

test("yearly schedule repays the full principal and ends at zero", () => {
  const loan = { principal: 500000, annualRatePercent: 10, months: 60 };
  const { monthlyEMI } = calculateEMI(loan);
  const schedule = buildYearlySchedule({ ...loan, monthlyEMI });

  assert.equal(schedule.length, 5);
  const principalPaid = schedule.reduce(
    (sum, row) => sum + row.principalPaid,
    0,
  );
  const interestPaid = schedule.reduce(
    (sum, row) => sum + row.interestPaid,
    0,
  );

  assert.equal(Math.round(principalPaid), 500000);
  assert.equal(schedule.at(-1).closingBalance, 0);
  assert.ok(interestPaid > 0);
  assert.ok(schedule[0].interestPaid > schedule.at(-1).interestPaid);
});

test("rejects empty, negative and out of range inputs", () => {
  const errors = validateEMIInputs(
    { principal: "", annualRatePercent: "-1", tenure: "0" },
    "years",
  );

  assert.match(errors.principal, /number/);
  assert.match(errors.annualRatePercent, /negative/);
  assert.match(errors.tenure, /greater than 0/);
});

test("rejects fractional months and values that are too large", () => {
  const monthErrors = validateEMIInputs(
    { principal: "100000", annualRatePercent: "10", tenure: "12.5" },
    "months",
  );
  const largeErrors = validateEMIInputs(
    { principal: "9999999999", annualRatePercent: "101", tenure: "601" },
    "months",
  );

  assert.match(monthErrors.tenure, /whole number/);
  assert.ok(largeErrors.principal);
  assert.ok(largeErrors.annualRatePercent);
  assert.ok(largeErrors.tenure);
});
