/* BuyLokal contact form (contact.html).
   It checks the fields and shows a message.
   Nothing is sent anywhere because this prototype has no server. */

// 1. Find the form and the box where messages are shown.
const contactForm = document.querySelector("#contact-form");
const statusBox = document.querySelector("#contact-status");

// 2. Show a message in the status box. Type is "ok" or "error".
function showStatus(text, type) {
    statusBox.textContent = text;
    statusBox.className = "contact-status " + type;
}

// 3. Run this code when the form is submitted.
contactForm.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    // Read what the person typed (trim removes extra spaces).
    const name = document.querySelector("#contact-name").value.trim();
    const email = document.querySelector("#contact-email").value.trim();
    const message = document.querySelector("#contact-message").value.trim();

    // Check the fields one by one.
    if (name === "") {
        showStatus("Please enter your name.", "error");
    } else if (!email.includes("@") || !email.includes(".")) {
        showStatus("Please enter a valid email address.", "error");
    } else if (message.length < 10) {
        showStatus("Your message must be at least 10 characters.", "error");
    } else {
        showStatus("Thank you, " + name + "! Your message was checked (demo only, not sent).", "ok");
        contactForm.reset();
    }
});
