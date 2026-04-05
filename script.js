// =============================================
//   CURRENCY CONVERTER - script.js
//   Uses: fetch(), async/await, public API
//   API: https://open.er-api.com (free, no key needed)
// =============================================


// ---- Step 1: Currency Data ----
// A map of currency code → { name, flagCode }
// flagCode is the 2-letter ISO country code used by flagsapi.com
// We only include major/common currencies here
const CURRENCY_INFO = {
  USD: { name: "United States Dollar",    flag: "US" },
  EUR: { name: "Euro",                    flag: "EU" },
  GBP: { name: "British Pound",           flag: "GB" },
  INR: { name: "Indian Rupee",            flag: "IN" },
  JPY: { name: "Japanese Yen",            flag: "JP" },
  CAD: { name: "Canadian Dollar",         flag: "CA" },
  AUD: { name: "Australian Dollar",       flag: "AU" },
  CHF: { name: "Swiss Franc",             flag: "CH" },
  CNY: { name: "Chinese Yuan",            flag: "CN" },
  SGD: { name: "Singapore Dollar",        flag: "SG" },
  HKD: { name: "Hong Kong Dollar",        flag: "HK" },
  MXN: { name: "Mexican Peso",            flag: "MX" },
  BRL: { name: "Brazilian Real",          flag: "BR" },
  ZAR: { name: "South African Rand",      flag: "ZA" },
  SEK: { name: "Swedish Krona",           flag: "SE" },
  NOK: { name: "Norwegian Krone",         flag: "NO" },
  DKK: { name: "Danish Krone",            flag: "DK" },
  NZD: { name: "New Zealand Dollar",      flag: "NZ" },
  AED: { name: "UAE Dirham",              flag: "AE" },
  SAR: { name: "Saudi Riyal",             flag: "SA" },
  PKR: { name: "Pakistani Rupee",         flag: "PK" },
  BDT: { name: "Bangladeshi Taka",        flag: "BD" },
  LKR: { name: "Sri Lankan Rupee",        flag: "LK" },
  NPR: { name: "Nepalese Rupee",          flag: "NP" },
  MYR: { name: "Malaysian Ringgit",       flag: "MY" },
  IDR: { name: "Indonesian Rupiah",       flag: "ID" },
  PHP: { name: "Philippine Peso",         flag: "PH" },
  THB: { name: "Thai Baht",              flag: "TH" },
  KRW: { name: "South Korean Won",        flag: "KR" },
  RUB: { name: "Russian Ruble",           flag: "RU" },
  TRY: { name: "Turkish Lira",            flag: "TR" },
  EGP: { name: "Egyptian Pound",          flag: "EG" },
  NGN: { name: "Nigerian Naira",          flag: "NG" },
  KES: { name: "Kenyan Shilling",         flag: "KE" },
  GHS: { name: "Ghanaian Cedi",           flag: "GH" },
  PLN: { name: "Polish Zloty",            flag: "PL" },
  CZK: { name: "Czech Koruna",            flag: "CZ" },
  HUF: { name: "Hungarian Forint",        flag: "HU" },
  RON: { name: "Romanian Leu",            flag: "RO" },
  ILS: { name: "Israeli Shekel",          flag: "IL" },
  QAR: { name: "Qatari Riyal",            flag: "QA" },
  KWD: { name: "Kuwaiti Dinar",           flag: "KW" },
  BHD: { name: "Bahraini Dinar",          flag: "BH" },
  OMR: { name: "Omani Rial",              flag: "OM" },
  JOD: { name: "Jordanian Dinar",         flag: "JO" },
  TWD: { name: "Taiwan Dollar",           flag: "TW" },
  HRK: { name: "Croatian Kuna",           flag: "HR" },
  BGN: { name: "Bulgarian Lev",           flag: "BG" },
  UAH: { name: "Ukrainian Hryvnia",       flag: "UA" },
  MAD: { name: "Moroccan Dirham",         flag: "MA" },
  CLP: { name: "Chilean Peso",            flag: "CL" },
  COP: { name: "Colombian Peso",          flag: "CO" },
  PEN: { name: "Peruvian Sol",            flag: "PE" },
  ARS: { name: "Argentine Peso",          flag: "AR" },
};


// ---- Step 2: Grab DOM Elements ----
// We store references to HTML elements so we can work with them in JS
const amountInput   = document.getElementById("amount");
const fromSelect    = document.getElementById("from-currency");
const toSelect      = document.getElementById("to-currency");
const fromFlag      = document.getElementById("from-flag");
const toFlag        = document.getElementById("to-flag");
const convertBtn    = document.getElementById("convert-btn");
const swapBtn       = document.getElementById("swap-btn");
const resultBox     = document.getElementById("result-box");
const resultValue   = document.getElementById("result-value");
const resultRate    = document.getElementById("result-rate");
const errorMsg      = document.getElementById("error-msg");


// ---- Step 3: Populate Dropdowns ----
// This function fills both "From" and "To" <select> dropdowns
// with currency options fetched from the API
async function loadCurrencies() {
  try {
    // Fetch available currencies using USD as base
    // open.er-api.com is free and requires no API key
    const response = await fetch("https://open.er-api.com/v6/latest/USD");
    const data     = await response.json();

    // 'data.rates' is an object like { EUR: 0.92, INR: 83.5, ... }
    const apiCodes = Object.keys(data.rates); // get all currency codes

    // Clear the "Loading..." placeholder options
    fromSelect.innerHTML = "";
    toSelect.innerHTML   = "";

    // Loop through all API currency codes and create <option> elements
    apiCodes.forEach(code => {
      // Check if we have info (name) for this currency code
      const info = CURRENCY_INFO[code];
      // Display format: "USD — United States Dollar" or just "USD" if unknown
      const label = info ? `${code} — ${info.name}` : code;

      // Create option for "From" dropdown
      const optFrom = document.createElement("option");
      optFrom.value       = code;
      optFrom.textContent = label;
      fromSelect.appendChild(optFrom);

      // Create option for "To" dropdown (same content, separate element)
      const optTo = document.createElement("option");
      optTo.value       = code;
      optTo.textContent = label;
      toSelect.appendChild(optTo);
    });

    // Set default values: USD → INR (common for Indian students 😄)
    fromSelect.value = "USD";
    toSelect.value   = "INR";

    // Show flags for the default selections
    updateFlag("from");
    updateFlag("to");

  } catch (error) {
    // If API fails, show a friendly error message
    showError("Could not load currencies. Please check your internet connection.");
    console.error("Error loading currencies:", error);
  }
}


// ---- Step 4: Update Flag Image ----
// Called when user changes dropdown; shows country flag
// 'which' is either "from" or "to"
function updateFlag(which) {
  const select  = which === "from" ? fromSelect  : toSelect;
  const flagImg = which === "from" ? fromFlag    : toFlag;

  const code = select.value;             // e.g. "USD"
  const info = CURRENCY_INFO[code];      // look up our local data

  if (info && info.flag) {
    // Build the flag image URL using flagsapi.com
    // Format: https://flagsapi.com/{COUNTRY_CODE}/flat/32.png
    const flagURL = `https://flagsapi.com/${info.flag}/flat/32.png`;
    flagImg.src = flagURL;

    // Show the flag image (it's hidden by default in CSS)
    flagImg.style.display = "block";

    // If the image fails to load (unknown flag), hide it silently
    flagImg.onerror = () => { flagImg.style.display = "none"; };
  } else {
    // No flag data available → hide the image element
    flagImg.style.display = "none";
  }
}


// ---- Step 5: Validate User Input ----
// Returns true if input is valid, false otherwise
function validateInput() {
  const amount = parseFloat(amountInput.value);

  // Check 1: Is the field empty?
  if (amountInput.value.trim() === "") {
    showError("Please enter an amount.");
    return false;
  }

  // Check 2: Is it a valid positive number?
  if (isNaN(amount) || amount <= 0) {
    showError("Please enter a valid amount greater than 0.");
    return false;
  }

  // All good → clear any previous errors
  clearError();
  return true;
}


// ---- Step 6: Perform Conversion ----
// This is the main function — called when "Convert" is clicked
async function convertCurrency() {
  // First, validate the input
  if (!validateInput()) return; // stop if invalid

  const amount   = parseFloat(amountInput.value);
  const fromCode = fromSelect.value;  // e.g. "USD"
  const toCode   = toSelect.value;    // e.g. "INR"

  // If both currencies are the same, result = same amount
  if (fromCode === toCode) {
    displayResult(amount, amount, fromCode, toCode, 1);
    return;
  }

  // Show loading state on button
  convertBtn.textContent = "Converting...";
  convertBtn.classList.add("loading");
  convertBtn.disabled = true;

  try {
    // Fetch latest rates with 'fromCode' as the base currency
    // Example URL: https://open.er-api.com/v6/latest/USD
    const response = await fetch(`https://open.er-api.com/v6/latest/${fromCode}`);
    const data     = await response.json();

    // Check if the API returned a successful response
    if (data.result !== "success") {
      throw new Error("API returned an error.");
    }

    // Get the exchange rate for the target currency
    const rate          = data.rates[toCode];
    const convertedAmt  = amount * rate;

    // Show the result on screen
    displayResult(amount, convertedAmt, fromCode, toCode, rate);

  } catch (error) {
    // Something went wrong (network issue, API down, etc.)
    showError("Conversion failed. Please try again later.");
    console.error("Conversion error:", error);
  } finally {
    // Always reset the button (whether success or error)
    convertBtn.textContent = "Convert";
    convertBtn.classList.remove("loading");
    convertBtn.disabled = false;
  }
}


// ---- Step 7: Display Result ----
// Updates the result box with the converted value
function displayResult(amount, converted, fromCode, toCode, rate) {
  // Format: 2 decimal places for most, 0 for JPY/KRW etc.
  const noDecimalCodes = ["JPY", "KRW", "IDR", "HUF", "CLP"];
  const decimals = noDecimalCodes.includes(toCode) ? 0 : 2;

  // Build display strings
  const formattedConverted = converted.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  // Main result line: e.g. "85.00 INR"
  resultValue.textContent = `${formattedConverted} ${toCode}`;

  // Sub-line: exchange rate info, e.g. "1 USD = 85.00 INR"
  resultRate.textContent = `1 ${fromCode} = ${rate.toFixed(4)} ${toCode}`;

  // Make result box visible (it's display:none by default)
  resultBox.style.display = "block";
}


// ---- Step 8: Swap Currencies ----
// Swaps the "From" and "To" dropdowns
function swapCurrencies() {
  // Temporarily store "From" value
  const temp = fromSelect.value;

  // Swap values
  fromSelect.value = toSelect.value;
  toSelect.value   = temp;

  // Update flags to match new selection
  updateFlag("from");
  updateFlag("to");

  // Hide old result since currency order changed
  resultBox.style.display = "none";
  clearError();
}


// ---- Helper: Show Error Message ----
function showError(message) {
  errorMsg.textContent = message;
}

// ---- Helper: Clear Error Message ----
function clearError() {
  errorMsg.textContent = "";
}


// ---- Step 9: Event Listeners ----
// These listen for user interactions and call the right functions

// Convert button click
convertBtn.addEventListener("click", convertCurrency);

// Swap button click
swapBtn.addEventListener("click", swapCurrencies);

// When user changes "From" dropdown → update its flag
fromSelect.addEventListener("change", () => {
  updateFlag("from");
  resultBox.style.display = "none"; // hide old result
});

// When user changes "To" dropdown → update its flag
toSelect.addEventListener("change", () => {
  updateFlag("to");
  resultBox.style.display = "none"; // hide old result
});

// Allow pressing Enter key on the amount field to trigger conversion
amountInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    convertCurrency();
  }
});

// Clear error when user starts typing a new amount
amountInput.addEventListener("input", clearError);


// ---- Step 10: Initialize the App ----
// Called once when the page first loads
loadCurrencies();