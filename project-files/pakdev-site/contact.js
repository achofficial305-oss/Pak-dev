
const form = document.getElementById("contact-form");
const status = document.getElementById("contact-status");
const button = document.getElementById("contact-submit");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    button.disabled = true;
    button.textContent = "Sending...";
    status.textContent = "";

    try {
        const response = await fetch(
            "https://api.web3forms.com/submit",
            {
                method: "POST",
                body: new FormData(form)
            }
        );

        const result = await response.json();

        if (result.success) {
            status.textContent = "Message sent successfully!";
            status.style.color = "#22c55e";
            form.reset();
        } else {
            throw new Error(result.message);
        }

    } catch (error) {
        status.textContent = "Message failed. Please try again.";
        status.style.color = "#ef4444";
        console.error(error);

    } finally {
        button.disabled = false;
        button.textContent = "Send Message";
    }
});
