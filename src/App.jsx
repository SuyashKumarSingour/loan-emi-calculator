import { useMemo, useState } from "react";
import "./App.css";
import {
  buildYearlySchedule,
  calculateEMI,
  formatINR,
  validateEMIInputs,
} from "./emi.js";

const presets = [
  {
    label: "Personal loan example",
    principal: "100000",
    annualRatePercent: "12",
    tenure: "3",
    tenureUnit: "years",
  },
  {
    label: "Car loan example",
    principal: "800000",
    annualRatePercent: "9.5",
    tenure: "5",
    tenureUnit: "years",
  },
  {
    label: "Home loan example",
    principal: "5000000",
    annualRatePercent: "8.5",
    tenure: "20",
    tenureUnit: "years",
  },
];

function Field({ id, label, hint, error, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-describedby={`${id}-hint ${error ? `${id}-error` : ""}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      <p className="hint" id={`${id}-hint`}>
        {hint}
      </p>
      {error ? (
        <p className="error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function App() {
  const [values, setValues] = useState({
    principal: "500000",
    annualRatePercent: "10",
    tenure: "5",
  });
  const [tenureUnit, setTenureUnit] = useState("years");
  const [touched, setTouched] = useState({});

  const months = useMemo(() => {
    const tenure = Number(values.tenure);
    if (!Number.isFinite(tenure)) return NaN;
    return tenureUnit === "years" ? Math.round(tenure * 12) : tenure;
  }, [tenureUnit, values.tenure]);

  const allErrors = useMemo(
    () => validateEMIInputs(values, tenureUnit),
    [tenureUnit, values],
  );

  const result = useMemo(() => {
    if (Object.keys(allErrors).length > 0) return null;
    return calculateEMI({
      principal: Number(values.principal),
      annualRatePercent: Number(values.annualRatePercent),
      months,
    });
  }, [allErrors, months, values]);

  const schedule = useMemo(() => {
    if (!result) return [];
    return buildYearlySchedule({
      principal: Number(values.principal),
      annualRatePercent: Number(values.annualRatePercent),
      months: result.months,
      monthlyEMI: result.monthlyEMI,
    });
  }, [result, values]);

  const principalShare = result
    ? (Number(values.principal) / result.totalPayment) * 100
    : 0;
  const interestShare = result ? 100 - principalShare : 0;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function markTouched(event) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  function fieldError(name) {
    return touched[name] ? allErrors[name] : undefined;
  }

  function applyPreset(preset) {
    setValues({
      principal: preset.principal,
      annualRatePercent: preset.annualRatePercent,
      tenure: preset.tenure,
    });
    setTenureUnit(preset.tenureUnit);
    setTouched({});
  }

  function switchTenureUnit(nextUnit) {
    if (nextUnit === tenureUnit) return;
    const tenure = Number(values.tenure);
    if (Number.isFinite(tenure) && values.tenure.trim() !== "") {
      const converted =
        nextUnit === "months" ? tenure * 12 : tenure / 12;
      setValues((current) => ({
        ...current,
        tenure: String(Math.round(converted * 100) / 100),
      }));
    }
    setTenureUnit(nextUnit);
    setTouched({});
  }

  const principalValue = Number(values.principal);
  const amountHint =
    Number.isFinite(principalValue) && principalValue > 0
      ? `Example: 500000 (${formatINR(principalValue)})`
      : "Example: 500000";

  return (
    <main className="page">
      <section className="card" aria-labelledby="page-title">
        <p className="eyebrow">Credit Samadhaan Backend Developer task</p>
        <h1 id="page-title">Loan EMI Calculator</h1>
        <p className="intro">
          Enter the loan amount, annual interest rate and tenure. Your monthly
          EMI, total interest and year-by-year breakup update as you type.
        </p>

        <div className="presets" aria-label="Example loans">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="preset"
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={(event) => event.preventDefault()} noValidate>
          <Field
            id="principal"
            name="principal"
            label="Loan amount (Rs.)"
            hint={amountHint}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="500000"
            value={values.principal}
            error={fieldError("principal")}
            onChange={updateField}
            onBlur={markTouched}
          />

          <Field
            id="annualRatePercent"
            name="annualRatePercent"
            label="Annual interest rate (%)"
            hint="Example: 10.5 for 10.5% per year. Enter 0 for a zero interest loan."
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="10.5"
            value={values.annualRatePercent}
            error={fieldError("annualRatePercent")}
            onChange={updateField}
            onBlur={markTouched}
          />

          <div className="field">
            <span className="field-label" id="tenure-label">
              Tenure
            </span>
            <div className="segmented" role="group" aria-labelledby="tenure-label">
              <button
                type="button"
                aria-pressed={tenureUnit === "years"}
                className={tenureUnit === "years" ? "active" : ""}
                onClick={() => switchTenureUnit("years")}
              >
                Years
              </button>
              <button
                type="button"
                aria-pressed={tenureUnit === "months"}
                className={tenureUnit === "months" ? "active" : ""}
                onClick={() => switchTenureUnit("months")}
              >
                Months
              </button>
            </div>
            <Field
              id="tenure"
              label={`Tenure (${tenureUnit})`}
              hint={
                tenureUnit === "years"
                  ? "Example: 5 means 60 monthly payments."
                  : "Example: 60 means 60 monthly payments."
              }
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder={tenureUnit === "years" ? "5" : "60"}
              value={values.tenure}
              error={fieldError("tenure")}
              onChange={updateField}
              onBlur={markTouched}
            />
          </div>
        </form>

        <section className="result" aria-live="polite" aria-label="EMI result">
          {result ? (
            <>
              <div className="result-main">
                <span>Monthly EMI</span>
                <strong>{formatINR(result.monthlyEMI)}</strong>
              </div>

              <div className="split" aria-label="Principal and interest split">
                <div
                  className="split-principal"
                  style={{ width: `${principalShare}%` }}
                />
                <div
                  className="split-interest"
                  style={{ width: `${interestShare}%` }}
                />
              </div>
              <p className="split-labels">
                <span>
                  Principal {formatINR(Number(values.principal))} (
                  {principalShare.toFixed(1)}%)
                </span>
                <span>
                  Interest {formatINR(result.totalInterest)} (
                  {interestShare.toFixed(1)}%)
                </span>
              </p>

              <dl>
                <div>
                  <dt>Total interest</dt>
                  <dd>{formatINR(result.totalInterest)}</dd>
                </div>
                <div>
                  <dt>Total payment</dt>
                  <dd>{formatINR(result.totalPayment)}</dd>
                </div>
                <div>
                  <dt>Number of payments</dt>
                  <dd>{result.months} months</dd>
                </div>
              </dl>

              <details className="schedule">
                <summary>Year-by-year breakup</summary>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Principal paid</th>
                        <th>Interest paid</th>
                        <th>Balance left</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedule.map((row) => (
                        <tr key={row.year}>
                          <td>{row.year}</td>
                          <td>{formatINR(row.principalPaid)}</td>
                          <td>{formatINR(row.interestPaid)}</td>
                          <td>{formatINR(row.closingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          ) : (
            <p className="result-empty">
              Fill all three fields with valid values to see your EMI.
            </p>
          )}
        </section>

        <p className="disclaimer">
          Estimate only, using the reducing-balance method. Processing fees,
          taxes and lender charges are not included, and your lender may round
          EMI amounts slightly differently.
        </p>
      </section>
    </main>
  );
}
