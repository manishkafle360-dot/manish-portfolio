// Footer year updates itself
document.getElementById("year").textContent = new Date().getFullYear();

// ---------------------------------------------------------------
// CONTACT FORM -> GOOGLE SHEETS
// Paste your Apps Script "Web app URL" here (see google-apps-script.gs)
// ---------------------------------------------------------------
const SHEET_URL = "https://script.google.com/macros/s/AKfycbwPrp-UB6gzDzGxlbPKLB3vcBIQWOTMEH8FBpJ50gilSdjEfveZbJfv4eUd9GwTSZ3G/exec";

const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
const successEl = document.getElementById("form-success");
const button = form.querySelector(".send-btn");
const buttonHTML = button.innerHTML;

// Live character counter under the message box
const message = form.elements.message;
const charCount = document.getElementById("char-count");
message.addEventListener("input", () => (charCount.textContent = message.value.length));

// Remove the red border as soon as someone starts fixing a field
form.addEventListener("input", (e) => e.target.classList.remove("invalid"));

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the browser from leaving the page

  // Honeypot: if this hidden field has text, a bot filled it in
  if (form.website.value) return;

  // Our own validation, so the messages match the site's style
  const fields = [form.elements.name, form.elements.email, message];
  const bad = fields.filter((f) => !f.value.trim() || !f.checkValidity());
  fields.forEach((f) => f.classList.toggle("invalid", bad.includes(f)));
  if (bad.length) {
    show(bad.includes(form.elements.email) && form.elements.email.value
      ? "Please enter a valid email address."
      : "Please fill in your name, email and message.");
    bad[0].focus();
    return;
  }

  if (SHEET_URL.startsWith("PASTE_")) {
    show("The form isn't connected yet. Add your Apps Script URL in script.js.");
    return;
  }

  button.disabled = true;
  button.textContent = "Sending…";
  show("");

  try {
    // URLSearchParams sends the data as a plain form post, which Apps Script reads easily
    const response = await fetch(SHEET_URL, {
      method: "POST",
      body: new URLSearchParams(new FormData(form)),
    });
    const result = await response.json();
    if (result.result !== "success") throw new Error(result.error || "Unknown error");

    form.reset();
    charCount.textContent = "0";
    form.hidden = true;
    successEl.hidden = false;
  } catch (err) {
    console.error(err);
    show("Sorry, something went wrong. Please try again in a moment.");
  } finally {
    button.disabled = false;
    button.innerHTML = buttonHTML;
  }
});

document.getElementById("send-another").addEventListener("click", () => {
  successEl.hidden = true;
  form.hidden = false;
  form.elements.name.focus();
});

function show(text) {
  statusEl.textContent = text;
  statusEl.className = "form-status full" + (text ? " err" : "");
}
