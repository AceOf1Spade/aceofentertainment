/* ♠ SPADE / ACEOFENTERTAINMENT
   Built by Spade.
*/

"use strict";

// ==============================
// 01 / ENABLE ENHANCED FEATURES
// ==============================

document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

// ==============================
// 02 / MOBILE NAVIGATION
// ==============================

const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

const mobileLayout = window.matchMedia(
  "(max-width: 900px)"
);

function closeMenu(returnFocus = false) {
  if (!menuButton || !mainNav) return;

  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
  mainNav.classList.remove("open");

  if (returnFocus) {
    menuButton.focus();
  }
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
    link.addEventListener("click", () => {
      closeMenu();
    });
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
    const clickedNavigation = mainNav.contains(event.target);
    const clickedMenuButton = menuButton.contains(event.target);

    if (!clickedNavigation && !clickedMenuButton) {
      closeMenu();
    }
  });

  mobileLayout.addEventListener("change", () => {
    closeMenu();
  });
}

// ==============================
// 03 / FOOTER YEAR
// ==============================

const yearLabel = document.querySelector("#year");

if (yearLabel) {
  yearLabel.textContent = new Date().getFullYear();
}

// ==============================
// 04 / SCROLL-CONTROLLED SPADE
//
// Normal scrolling controls the
// animation. Scrolling backward
// reverses the movement.
// ==============================

const portal = document.querySelector("#portal");

if (portal) {
  const symbol = portal.querySelector(".portal-symbol");
  const photo = portal.querySelector(".portal-photo");

  let animationQueued = false;

  function paintPortal() {
    animationQueued = false;

    if (!symbol || !photo) return;

    const scrollDistance = Math.max(
      1,
      portal.offsetHeight - window.innerHeight
    );

    const portalTop = portal.getBoundingClientRect().top;

    const progress = reducedMotion.matches
      ? 0
      : Math.max(
          0,
          Math.min(1, -portalTop / scrollDistance)
        );

    const rotation = progress * 22;
    const symbolScale = 1 + progress * 7;
    const symbolOpacity = 0.9 * (1 - progress);

    const photoScale = 1.04 + progress * 0.13;
    const photoOpacity = 0.46 + progress * 0.4;

    symbol.style.transform =
      `translate(-50%, -50%) ` +
      `rotate(${rotation}deg) ` +
      `scale(${symbolScale})`;

    symbol.style.opacity = String(symbolOpacity);

    photo.style.transform = `scale(${photoScale})`;
    photo.style.opacity = String(photoOpacity);
  }

  function schedulePortalAnimation() {
    if (animationQueued) return;

    animationQueued = true;

    window.requestAnimationFrame(paintPortal);
  }

  window.addEventListener(
    "scroll",
    schedulePortalAnimation,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    schedulePortalAnimation
  );

  reducedMotion.addEventListener(
    "change",
    schedulePortalAnimation
  );

  paintPortal();
}

// ==============================
// 05 / BOOKING FORM ELEMENTS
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
// 06 / EVENT PACKAGE SELECTION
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
  });
});

// ==============================
// 07 / SELECTION FROM ANOTHER PAGE
//
// Example:
// book.html?service=Custom%20Mix%20or%20Dance%20Edit
//
// Only existing select options
// are accepted.
// ==============================

if (eventType) {
  const parameters = new URLSearchParams(
    window.location.search
  );

  const requestedService = parameters.get("service");

  const optionExists = Array.from(eventType.options).some(
    (option) => option.value === requestedService
  );

  if (optionExists) {
    eventType.value = requestedService;
  }
}

// ==============================
// 08 / SUBMIT BOOKING INQUIRY
//
// The endpoint is defined in the
// form's action in book.html.
// ==============================

if (inquiryForm && sendButton) {
  inquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (sending || !inquiryForm.reportValidity()) {
      return;
    }

    // Capture values before disabling the fields.
    const data = new FormData(inquiryForm);

    const originalButtonText = sendButton.textContent;

    const fields = Array.from(
      inquiryForm.querySelectorAll(
        "input, select, textarea"
      )
    );

    const disabledBefore = fields.map(
      (field) => field.disabled
    );

    sending = true;

    sendButton.disabled = true;
    sendButton.textContent = "Sending…";

    inquiryForm.setAttribute("aria-busy", "true");

    setStatus("Sending your inquiry…");

    // Prevent edits while this submission is in progress.
    fields.forEach((field) => {
      field.disabled = true;
    });

    try {
      const response = await fetch(inquiryForm.action, {
        method: "POST",
        body: data,
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        setStatus(
          "Your inquiry was not accepted. " +
          "Your details are still here. " +
          "Try again, or email aceof1.spade210@gmail.com.",
          "error"
        );

        return;
      }

      // Clear only after the service accepts the inquiry.
      inquiryForm.reset();

      setStatus(
        "Thanks! Your inquiry was submitted. " +
        "Spade will follow up by email to discuss " +
        "your plans and quote. " +
        "Your date is not reserved yet.",
        "success"
      );
    } catch {
      // Preserve input when delivery cannot be confirmed.
      setStatus(
        "We couldn’t confirm your submission. " +
        "Your details are still here. " +
        "Email aceof1.spade210@gmail.com, " +
        "or try again later.",
        "error"
      );
    } finally {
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

// ==============================
// 09 / EXPANDABLE PHOTO VIEWER
//
// Native dialog supports Escape
// dismissal and keeps keyboard
// focus inside the viewer.
// ==============================

const photoViewer = document.querySelector("#photo-viewer");
const largePhoto = document.querySelector("#large-photo");
const photoCaption = document.querySelector("#photo-caption");
const closePhotoButton = document.querySelector("#close-photo");

let photoTrigger = null;

if (
  photoViewer &&
  largePhoto &&
  photoCaption &&
  closePhotoButton &&
  typeof photoViewer.showModal === "function"
) {
  document.querySelectorAll("[data-photo]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const thumbnail = link.querySelector("img");

      if (!thumbnail) return;

      event.preventDefault();

      photoTrigger = link;

      largePhoto.src = link.href;
      largePhoto.alt = thumbnail.alt;

      photoCaption.textContent =
        link.dataset.caption || "";

      photoViewer.showModal();
    });
  });

  closePhotoButton.addEventListener("click", () => {
    photoViewer.close();
  });

  photoViewer.addEventListener("close", () => {
    if (photoTrigger) {
      photoTrigger.focus();
    }
  });

  // Click the empty dialog area to close.
  photoViewer.addEventListener("click", (event) => {
    if (event.target === photoViewer) {
      photoViewer.close();
    }
  });
}

// ==============================
// 10 / ♠ DEVELOPER SIGNATURE
// ==============================

console.info(
  "♠ Built by Spade. " +
  "From a first transition to a world of sound."
);