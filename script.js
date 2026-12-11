document.addEventListener("DOMContentLoaded", () => {

  // APPOINTMENT FORM
  const form = document.getElementById("contact-form");
  const status = document.getElementById("status");

  const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbz6lqFpP7y6CjpnN1AmcP5bvOIKRflZ_m6rGXMFKaTN4qhGlD2PuVl1LnBDrCPwLWk/exec";

  if (form && status) {
    const button = form.querySelector("button[type='submit']");
    const originalButtonText = button
      ? button.textContent
      : "Send Appointment Request";

    // Prevent selecting a date in the past
    const dateInput = document.getElementById("preferredDate");

    if (dateInput) {
      const today = new Date();
      const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
      ).toISOString().split("T")[0];

      dateInput.min = localDate;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(form);

      const appointment = {
        name: formData.get("name"),
        phone: formData.get("phone"),
        service: formData.get("service"),
        preferredDate: new Date(
          formData.get("preferredDate") + "T12:00:00"
        ).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric"
        }),
        message: formData.get("message")
      };

      status.textContent = "Submitting your appointment request...";

      if (button) {
        button.disabled = true;
        button.textContent = "Submitting...";
      }

      try {
        // SAVE APPOINTMENT TO GOOGLE SHEETS
        const sheetsRequest = fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          body: new URLSearchParams(appointment)
        });

        // SEND EMAIL NOTIFICATION THROUGH FORMSPREE
        formData.set("preferredDate", appointment.preferredDate);
        const emailRequest = fetch(form.action, {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json"
          }
        });

        const [sheetsResult, emailResult] = await Promise.allSettled([
          sheetsRequest,
          emailRequest
        ]);

        const sheetsSent = sheetsResult.status === "fulfilled";
        const emailSent =
          emailResult.status === "fulfilled" &&
          emailResult.value.ok;

        if (sheetsSent && emailSent) {
          status.textContent =
            "✓ Appointment request submitted successfully! We'll be in touch.";

          form.reset();

        } else if (sheetsSent) {
          status.textContent =
            "Your appointment request was submitted, but the email notification may have failed.";

          form.reset();

        } else if (emailSent) {
          status.textContent =
            "Your email notification was sent, but saving to the appointment spreadsheet may have failed.";

        } else {
          status.textContent =
            "Something went wrong. Please try again.";
        }

      } catch (error) {
        console.error("Appointment submission error:", error);

        status.textContent =
          "Network error. Please try again later.";

      } finally {
        if (button) {
          button.disabled = false;
          button.textContent = originalButtonText;
        }
      }
    });
  }


  // SOCIALS MODAL
  const socialsBtn = document.getElementById("socials-btn");
  const socialsModal = document.getElementById("socials-modal");

  function openSocials() {
    if (!socialsModal) return;

    socialsModal.style.display = "flex";
    socialsModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeSocials() {
    if (!socialsModal) return;

    socialsModal.style.display = "none";
    socialsModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (socialsBtn) {
    socialsBtn.addEventListener("click", openSocials);
  }


  // GALLERY LIGHTBOX
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");

  function openLightbox(src, caption = "") {
    if (!lightbox || !lightboxImg) return;

    lightboxImg.src = src;
    lightboxImg.alt = caption;

    if (lightboxCaption) {
      lightboxCaption.textContent = caption;
    }

    lightbox.style.display = "flex";
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;

    lightbox.style.display = "none";
    lightbox.setAttribute("aria-hidden", "true");

    if (lightboxImg) {
      lightboxImg.src = "";
    }

    document.body.style.overflow = "";
  }

  document.querySelectorAll(".img-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const img = button.querySelector("img");

      if (!img) return;

      const fullImage = img.dataset.full || img.src;
      const caption = button.dataset.caption || img.alt || "";

      openLightbox(fullImage, caption);
    });
  });

  document.querySelectorAll(".lb-close").forEach((button) => {
    button.addEventListener("click", closeLightbox);
  });

  window.closeSocials = closeSocials;

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  if (socialsModal) {
    socialsModal.addEventListener("click", (e) => {
      if (e.target === socialsModal) {
        closeSocials();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeSocials();
    }
  });

});
