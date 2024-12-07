import { fetchRequestComponent } from "../../../fetchRequestComponent.js";
import { openOTPEmailModal } from "./openOTPEmailModal.js";
import { showModal } from "../../../showModal.js";

const submitNewEmail = async (user) => {
  const form = document.getElementById("submitNewEmailForm");
  const email = document.getElementById("email-address");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      if (user.emailVerified !== true) {
        showModal(`Please verify your email first!`);
        return;
      }

      // Request OTP for the email
      const response = await fetchRequestComponent(
        email.value,
        "POST",
        "/requestEmailOTP",
        user
      );
      if (response.status !== 200) {
        throw new Error(response.message);
      }

      openOTPEmailModal(user, email.value); // Open the modal and wait for OTP
    } catch (error) {
      console.error("Error requesting OTP:", error);
      showModal(`Error! ${error.message}`, "error");
    }
  });
};

export { submitNewEmail };
