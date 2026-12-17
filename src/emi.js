const MAX_PRINCIPAL = 1_000_000_000;
const MAX_RATE_PERCENT = 100;
const MAX_TENURE_YEARS = 50;
const MAX_TENURE_MONTHS = MAX_TENURE_YEARS * 12;

function parseNumber(value) {
  if (typeof value === "number") return value;
  if (typeof value !== "string" || value.trim() === "") return NaN;
  return Number(value.trim());
}

export function validateEMIInputs(values, tenureUnit = "years") {
  const errors = {};

  const principal = parseNumber(values.principal);
  if (Number.isNaN(principal)) {
    errors.principal = "Enter the loan amount as a number.";
  } else if (principal <= 0) {
    errors.principal = "Loan amount must be greater than 0.";
  } else if (principal > MAX_PRINCIPAL) {
    errors.principal = "Loan amount looks too large. Please check the value.";
  }

  const annualRatePercent = parseNumber(values.annualRatePercent);
  if (Number.isNaN(annualRatePercent)) {
    errors.annualRatePercent = "Enter the annual interest rate as a number.";
  } else if (annualRatePercent < 0) {
    errors.annualRatePercent = "Interest rate cannot be negative.";
  } else if (annualRatePercent > MAX_RATE_PERCENT) {
    errors.annualRatePercent = "Interest rate cannot be more than 100%.";
  }

  const tenure = parseNumber(values.tenure);
  if (Number.isNaN(tenure)) {
    errors.tenure = `Enter the tenure in ${tenureUnit} as a number.`;
  } else if (tenureUnit === "months" && !Number.isInteger(tenure)) {
    errors.tenure = "Tenure in months must be a whole number.";
  } else if (tenure <= 0) {
    errors.tenure =
      tenureUnit === "months"
        ? "Tenure must be at least 1 month."
        : "Tenure must be greater than 0 years.";
  } else if (
    tenureUnit === "years" &&
    Math.round(tenure * 12) > MAX_TENURE_MONTHS
  ) {
    errors.tenure = "Tenure cannot be more than 50 years.";
  } else if (tenureUnit === "months" && tenure > MAX_TENURE_MONTHS) {
    errors.tenure = "Tenure cannot be more than 600 months.";
  }

  return errors;
}

export function calculateEMI({ principal, annualRatePercent, months }) {
  const monthlyRate = annualRatePercent / 12 / 100;

  let monthlyEMI;
  if (monthlyRate === 0) {
    monthlyEMI = principal / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEMI = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEMI * months;
  const totalInterest = totalPayment - principal;

  return {
    months,
    monthlyEMI,
    totalInterest,
    totalPayment,
  };
}

export function buildYearlySchedule({
  principal,
  annualRatePercent,
  months,
  monthlyEMI,
}) {
  const monthlyRate = annualRatePercent / 12 / 100;
  let balance = principal;
  const schedule = [];

  for (let month = 1; month <= months; month += 1) {
    const interestPaid = balance * monthlyRate;
    const principalPaid =
      month === months ? balance : monthlyEMI - interestPaid;
    balance = Math.max(0, balance - principalPaid);

    const yearIndex = Math.ceil(month / 12) - 1;
    if (!schedule[yearIndex]) {
      schedule[yearIndex] = {
        year: yearIndex + 1,
        principalPaid: 0,
        interestPaid: 0,
        closingBalance: balance,
      };
    }

    schedule[yearIndex].principalPaid += principalPaid;
    schedule[yearIndex].interestPaid += interestPaid;
    schedule[yearIndex].closingBalance = balance;
  }

  return schedule;
}

export function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}
