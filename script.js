/* ♠ ACEOFENTERTAINMENT | Artist: Spade */
"use strict";

// ==============================
// MOBILE MENU
// ==============================
const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const mobileLayout = window.matchMedia("(max-width: 900px)");

function closeMenu(returnFocus = false) {
  if (!menuButton || !mainNav) return;

  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
  mainNav.classList.remove("open");

  if (returnFocus) menuButton.focus();
}

if (menuButton && mainNav) {
  menuButton.addEventListener("click", () => {
    const isOpen =
      menuButton.getAttribute("aria-expanded") === "true";

    if (isOpen) {
      closeMenu();
      return;
    }

    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close menu");
    mainNav.classList.add("open");
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      mainNav.classList.contains("open")
    ) {
      closeMenu(true);
    }
  });

  document.addEventListener("click", (event) => {
    if (
      !mainNav.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });

  mobileLayout.addEventListener("change", () => closeMenu());
}

// ==============================
// FOOTER YEAR
// ==============================
const yearLabel = document.querySelector("#year");

if (yearLabel) {
  yearLabel.textContent = new Date().getFullYear();
}

// ==============================
// BOOKING FORM ELEMENTS
// ==============================
const inquiryForm = document.querySelector("#inquiry-form");
const eventType = document.querySelector("#event-type");
const sendButton = document.querySelector("#send-inquiry");
const inquiryStatus = document.querySelector("#inquiry-status");

let sending = false;

function setStatus(message, state = "") {
  if (!inquiryStatus) return;

  inquiryStatus.textContent = message;
  inquiryStatus.dataset.state = state;
}

// ==============================
// PACKAGE BUTTONS / PRESELECTION
// ==============================
document.querySelectorAll("[data-package]").forEach((link) => {
  link.addEventListener("click", () => {
    if (!eventType || sending) return;

    const choice = link.dataset.package;

    const optionExists = Array.from(eventType.options).some(
      (option) => option.value === choice
    );

    if (!optionExists) return;

    eventType.value = choice;

    setStatus(
      `${choice} selected. Tell me a little about your plans.`
    );

    closeMenu();

    // The link's normal #contact navigation reveals the form.
  });
});

// ==============================
// SEND INQUIRY / FORMSPREE
// ==============================
if (inquiryForm && sendButton) {
  inquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Validate required fields and prevent duplicate clicks.
    if (sending || !inquiryForm.reportValidity()) return;

    // Capture values before temporarily disabling the fields.
    const data = new FormData(inquiryForm);
    const originalButtonText = sendButton.textContent;

    const fields = Array.from(
      inquiryForm.querySelectorAll("input, select, textarea")
    );

    const disabledBefore = fields.map(
      (field) => field.disabled
    );

    sending = true;
    sendButton.disabled = true;
    sendButton.textContent = "Sending…";

    inquiryForm.setAttribute("aria-busy", "true");
    setStatus("Sending your inquiry…");

    // Prevent edits while the captured inquiry is being sent.
    fields.forEach((field) => {
      field.disabled = true;
    });

    try {
      // Uses the Formspree endpoint in index.html.
      const response = await fetch(inquiryForm.action, {
        method: "POST",
        body: data,
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        setStatus(
          "Your inquiry was not accepted. Your details are still here. " +
          "Try again, or email aceof1.spade210@gmail.com.",
          "error"
        );

        return;
      }

      // Only clear the form after Formspree accepts the submission.
      inquiryForm.reset();

      setStatus(
        "Thanks! Your inquiry was submitted. Spade will follow up " +
        "by email to discuss your plans and quote. " +
        "Your date is not reserved yet.",
        "success"
      );
    } catch {
      // Preserve the client's details if submission cannot be confirmed.
      setStatus(
        "We couldn’t confirm your submission. Your details are still here. " +
        "Email aceof1.spade210@gmail.com, or try again later.",
        "error"
      );
    } finally {
      // Restore the form after either success or failure.
      fields.forEach((field, index) => {
        field.disabled = disabledBefore[index];
      });

      sending = false;
      sendButton.disabled = false;
      sendButton.textContent = originalButtonText;

      inquiryForm.removeAttribute("aria-busy");
    }
  });
}

/* ♠
   An inquiry starts a conversation.
   It does not take a payment or reserve a date.
*/