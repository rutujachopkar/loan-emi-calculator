"use strict";

// Select HTML elements
const loanForm = document.querySelector("#loan-form");

const amountField = document.querySelector("#amount");
const rateField = document.querySelector("#rate");
const monthsField = document.querySelector("#months");

const feedback = document.querySelector("#feedback");
const answerPanel = document.querySelector("#answer");

// Currency formatting
const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

// Calculate monthly EMI
function calculateMonthlyPayment(principal, monthlyPercent, months) {

    const monthlyRate = monthlyPercent / 100;

    // Special condition for zero interest
    if (monthlyRate === 0) {
        return principal / months;
    }

    const compound = Math.pow(1 + monthlyRate, months);

    const emi =
        (principal * monthlyRate * compound) /
        (compound - 1);

    return emi;
}

// Collect user input
function readLoanDetails() {

    return {
        principal: Number(amountField.value),
        monthlyPercent: Number(rateField.value),
        months: Number(monthsField.value)
    };
}

// Check input values
function validateLoanDetails(details) {

    if (
        !amountField.value.trim() ||
        !Number.isFinite(details.principal) ||
        details.principal <= 0 ||
        details.principal > 1000000000
    ) {
        return {
            message: "Enter a valid loan amount greater than zero.",
            field: amountField
        };
    }

    if (
        !rateField.value.trim() ||
        !Number.isFinite(details.monthlyPercent) ||
        details.monthlyPercent < 0 ||
        details.monthlyPercent > 100
    ) {
        return {
            message: "Enter a monthly interest rate from 0 to 100%.",
            field: rateField
        };
    }

    if (
        !monthsField.value.trim() ||
        !Number.isInteger(details.months) ||
        details.months < 1 ||
        details.months > 600
    ) {
        return {
            message: "Enter tenure between 1 and 600 whole months.",
            field: monthsField
        };
    }

    return null;
}

// Display calculation results
function renderSummary(details, emi) {

    const totalPayment = emi * details.months;
    const totalInterest = totalPayment - details.principal;

    document.querySelector("#emi-output").textContent =
        money.format(emi);

    document.querySelector("#principal-output").textContent =
        money.format(details.principal);

    document.querySelector("#interest-output").textContent =
        money.format(Math.max(0, totalInterest));

    document.querySelector("#repayment-output").textContent =
        money.format(totalPayment);

    answerPanel.hidden = false;
}

// Handle calculate button
loanForm.addEventListener("submit", function(event) {

    event.preventDefault();

    feedback.textContent = "";

    const details = readLoanDetails();
    const error = validateLoanDetails(details);

    if (error) {
        feedback.textContent = error.message;
        answerPanel.hidden = true;
        error.field.focus();
        return;
    }

    const emi = calculateMonthlyPayment(
        details.principal,
        details.monthlyPercent,
        details.months
    );

    if (!Number.isFinite(emi)) {
        feedback.textContent =
            "Values are too large. Please enter smaller values.";

        answerPanel.hidden = true;
        return;
    }

    renderSummary(details, emi);

});

// Handle reset button
loanForm.addEventListener("reset", function() {

    feedback.textContent = "";
    answerPanel.hidden = true;

});