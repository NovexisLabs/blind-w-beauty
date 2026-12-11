document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // BOOKING FORM
  // =====================================

  const form = document.getElementById("contact-form");
  const status = document.getElementById("status");

  if (form && status) {
    const button = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      status.textContent = "Sending your appointment request...";

      if (button) {
        button.disabled = true;
        button.textContent = "Booking...";
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: {
            Accept: "application/json"
          }
        });

        if (response.ok) {
          status.textContent = "✓ Appointment request sent successfully!";
          form.reset();
        } else {
          status.textContent = "Something went wrong. Please try again.";
        }

      } catch (error) {
        status.textContent = "Network error. Please try again later.";

      } finally {
        if (button) {
          button.disabled = false;
          button.textContent = "Book Now";
        }
      }
    });
  }

  // =====================================
  // SOCIALS MODAL
  // =====================================

  const socialsBtn = document.getElementById("socials-btn");
  const socialsModal = document.getElementById("socials-modal");

  function openSocials() {
    if (!socialsModal) return;

    socialsModal.style.display = "block";
    document.body.style.overflow = "hidden";
  }

  function closeSocials() {
    if (!socialsModal) return;

    socialsModal.style.display = "none";
    document.body.style.overflow = "";
  }

  if (socialsBtn) {
    socialsBtn.addEventListener("click", openSocials);
  }

  // =====================================
  // GALLERY LIGHTBOX
  // =====================================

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

  // =====================================
  // GALLERY IMAGE BUTTONS
  // =====================================

  document.querySelectorAll(".img-btn").forEach((button) => {

    button.addEventListener("click", () => {

      const img = button.querySelector("img");

      if (!img) return;

      const fullImage = img.dataset.full || img.src;
      const caption =
        button.dataset.caption ||
        img.alt ||
        "";

      openLightbox(fullImage, caption);

    });

  });

  // =====================================
  // CLOSE BUTTONS
  // =====================================

  document.querySelectorAll(".lb-close").forEach((button) => {
    button.addEventListener("click", closeLightbox);
  });

  // Support the existing inline closeSocials() call
  window.closeSocials = closeSocials;

  // =====================================
  // CLICK OUTSIDE TO CLOSE
  // =====================================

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

  // =====================================
  // ESCAPE KEY
  // =====================================

  document.addEventListener("keydown", (e) => {

    if (e.key === "Escape") {
      closeLightbox();
      closeSocials();
    }

  });

});
