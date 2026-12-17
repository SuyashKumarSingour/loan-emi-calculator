# Loan EMI Calculator

A small React web component built for the Credit Samadhaan Backend Developer Stage 2 task.

It takes a loan amount, an annual interest rate and a tenure in years or months, validates the inputs, and shows the monthly EMI, total interest, total payment, the principal-versus-interest split and a year-by-year repayment breakup. Example buttons for a personal loan, a car loan and a home loan fill typical values so the result is easy to compare.

This layout follows Credit Samadhaan's own loan calculators: loan amount, annual interest rate and tenure in, with monthly EMI, total interest and total amount payable out, using the reducing-balance method.

## Run it locally

Run `npm install`, then `npm run dev`, and open the local address Vite prints in your terminal, usually `http://localhost:5173`.

## Test it

Run `npm test`.

The tests cover a normal EMI calculation, a 0% interest loan, a year-by-year schedule that repays the full principal and ends at zero, fractional-month tenure, and invalid inputs.

## How it works

- The monthly interest rate is `annual rate / 12 / 100`.
- Tenure entered in years is converted to months, and tenure entered in months is used as it is.
- EMI formula: `P x r x (1 + r)^n / ((1 + r)^n - 1)`, where P is the principal, r is the monthly rate and n is the number of months.
- If the interest rate is 0, EMI is simply `principal / months`, so the calculator does not divide by zero.
- Total interest is `monthly EMI x months - principal`.
- The year-by-year breakup charges interest each month on the balance left, so the interest share falls over time while the principal share grows. The last month clears whatever balance remains.

The calculation, validation and schedule rules are in `src/emi.js`, kept separate from the React form in `src/App.jsx`, so they can be tested on their own.

## Validation

- Loan amount must be a number greater than 0.
- Interest rate must be a number from 0 to 100.
- Tenure must be greater than 0, no more than 50 years, and a whole number when entered in months.
- Error messages appear under the field that needs fixing, and the result area only shows numbers when all three inputs are valid.

## Note

Estimate only, using the reducing-balance method banks normally quote. Processing fees, taxes and other lender charges are not included, and a lender's rounding may differ slightly.
