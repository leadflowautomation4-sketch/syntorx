const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector("button[type='submit']");
  const statusMessage = contactForm.querySelector(".form-status");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    statusMessage.textContent = "Anfrage wird gesendet...";
    statusMessage.className = "form-status";
    submitButton.disabled = true;
    submitButton.textContent = "Wird gesendet...";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Die Anfrage konnte nicht gesendet werden.");
      }

      contactForm.reset();
      statusMessage.textContent =
        result.message || "Danke. Deine Anfrage ist angekommen.";
      statusMessage.className = "form-status success";
    } catch (error) {
      statusMessage.textContent =
        error.message || "Bitte versuche es gleich nochmal.";
      statusMessage.className = "form-status error";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Anfrage senden";
    }
  });
}
