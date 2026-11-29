
const rowsEl = document.getElementById("itemRows");
const grandTotalEl = document.getElementById("grandTotal");
const amountWordsEl = document.getElementById("amountWords");

// HTML Escape
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

// Add Product Row
function addRow(data = {}) {
  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td class="serial">${rowsEl.children.length + 1}</td>

    <td>
      <input class="cell-input description-input"
        placeholder="Product name"
        value="${escapeHtml(data.description || "")}">
    </td>

    <td class="image-cell">
      <img class="product-image" alt="Product image" hidden>

      <label class="image-picker no-print">
        Choose photo
        <input class="photo-input" type="file"
          accept="image/*" hidden>
      </label>
    </td>

    <td>
      <input class="cell-input quantity"
        type="number" min="0" step="any"
        placeholder="0">
    </td>

    <td>
      <input class="cell-input unit-price"
        type="number" min="0" step="any"
        placeholder="0.00">
    </td>

    <td class="line-total">0.00</td>

    <td class="no-print">
      <button class="remove-row" type="button">✕</button>
    </td>
  `;

  rowsEl.appendChild(tr);

  tr.querySelectorAll(".quantity, .unit-price")
    .forEach(input => {
      input.addEventListener("input", calculate);
    });

  // Remove Product
  tr.querySelector(".remove-row")
    .addEventListener("click", () => {
      tr.remove();
      renumber();
      calculate();
    });

  // Upload Product Picture
  tr.querySelector(".photo-input")
    .addEventListener("change", event => {

      const file = event.target.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
      }

      const img = tr.querySelector(".product-image");
      const reader = new FileReader();

      reader.onload = e => {
        img.src = e.target.result;
        img.hidden = false;
      };

      reader.readAsDataURL(file);
    });

  calculate();
}

// Serial Number Update
function renumber() {
  [...rowsEl.children].forEach((row, index) => {
    row.querySelector(".serial").textContent = index + 1;
  });
}

// Automatic Calculation
function calculate() {
  let total = 0;

  [...rowsEl.children].forEach(row => {

    const qty = Math.max(
      0,
      Number(row.querySelector(".quantity").value) || 0
    );

    const price = Math.max(
      0,
      Number(row.querySelector(".unit-price").value) || 0
    );

    const line = qty * price;

    row.querySelector(".line-total").textContent =
      money(line);

    total += line;
  });

  grandTotalEl.textContent = money(total);

  amountWordsEl.textContent =
    numberToWords(Math.round(total)) + " TAKA ONLY.";
}

// Currency Format
function money(value) {
  return value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Number to English Words
const ones = [
  "", "ONE", "TWO", "THREE", "FOUR",
  "FIVE", "SIX", "SEVEN", "EIGHT", "NINE",
  "TEN", "ELEVEN", "TWELVE", "THIRTEEN",
  "FOURTEEN", "FIFTEEN", "SIXTEEN",
  "SEVENTEEN", "EIGHTEEN", "NINETEEN"
];

const tens = [
  "", "", "TWENTY", "THIRTY", "FORTY",
  "FIFTY", "SIXTY", "SEVENTY",
  "EIGHTY", "NINETY"
];

function underThousand(n) {
  let out = "";

  if (n >= 100) {
    out += ones[Math.floor(n / 100)] + " HUNDRED";
    n %= 100;

    if (n) out += " ";
  }

  if (n >= 20) {
    out += tens[Math.floor(n / 10)];
    n %= 10;

    if (n) out += " " + ones[n];

  } else if (n > 0) {
    out += ones[n];
  }

  return out;
}

function numberToWords(number) {

  if (!Number.isFinite(number) || number < 0) {
    return "ZERO";
  }

  if (number === 0) return "ZERO";

  if (number > 999999999) {
    return number.toLocaleString("en-BD");
  }

  const parts = [];

  const crore = Math.floor(number / 10000000);
  number %= 10000000;

  const lakh = Math.floor(number / 100000);
  number %= 100000;

  const thousand = Math.floor(number / 1000);
  number %= 1000;

  if (crore) {
    parts.push(underThousand(crore) + " CRORE");
  }

  if (lakh) {
    parts.push(underThousand(lakh) + " LAKH");
  }

  if (thousand) {
    parts.push(underThousand(thousand) + " THOUSAND");
  }

  if (number) {
    parts.push(underThousand(number));
  }

  return parts.join(" ");
}

// Add Product Button
document.getElementById("addRowBtn")
  .addEventListener("click", () => addRow());

// Print / PDF
document.getElementById("printBtn")
  .addEventListener("click", () => window.print());

// Current Date
document.getElementById("quoteDate").value =
  new Date().toISOString().slice(0, 10);

// Company Logo Upload
document.getElementById("logoInput")
  .addEventListener("change", event => {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = e => {

      const img = document.getElementById("logoPreview");

      img.src = e.target.result;
      img.hidden = false;

      document.getElementById("logoPlaceholder").hidden = true;
    };

    reader.readAsDataURL(file);
  });

// Reset Quotation
document.getElementById("resetBtn")
  .addEventListener("click", () => {

    if (!confirm("Clear this quotation and start again?")) {
      return;
    }

    rowsEl.innerHTML = "";

    document.getElementById("customerName").value = "";
    document.getElementById("customerAddress").value = "";

    document.getElementById("subject").value =
      "SALES QUOTATION FOR KNITTING MACHINE PARTS.";

    document.getElementById("quoteDate").value =
      new Date().toISOString().slice(0, 10);

    document.getElementById("logoPreview").hidden = true;

    document.getElementById("logoPreview")
      .removeAttribute("src");

    document.getElementById("logoPlaceholder").hidden = false;

    addRow();
    addRow();
    addRow();
  });

// Initial Product Rows
addRow();
addRow();
addRow();
