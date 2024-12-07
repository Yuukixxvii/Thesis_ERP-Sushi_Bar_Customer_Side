import { fetchRequestComponent } from "../fetchRequestComponent.js";
import { showModal } from "../showModal.js";

const openOTPEmailSignupModal = async (email) => {
  const modal = document.getElementById("my_modal_1");
  if (!modal) return Promise.reject("Modal not found");

  modal.showModal();

  return new Promise((resolve) => {
    const otpForm = modal.querySelector("form");

    otpForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const otpCode = [...Array(6)]
        .map((_, i) => document.getElementById(`code-${i + 1}`).value)
        .join("");

      if (otpCode.length !== 6) {
        showModal("Invalid OTP. Please try again.", "error");
        return; // Do not reject, just return to let the user try again
      }

      try {
        const customerObject = {
          email: email,
          otp: otpCode,
        };

        const response = await fetchRequestComponent(
          customerObject,
          "POST",
          "/verifyEmailOTP",
          "user"
        );

        if (response.status !== 200) {
          throw new Error(response.message);
        }

        const errorElement = document.getElementById("helper-text-error");
        if (errorElement) {
          errorElement.textContent = "OTP Verified.";
        }

        showModal("OTP Verified.", "success");

        // Close the modal and resolve the promise
        modal.close();
        resolve(true); // ✅ Resolve the promise with `true`
      } catch (error) {
        console.error("Error verifying OTP:", error);

        const errorElement = document.getElementById("helper-text-error");
        if (errorElement) {
          errorElement.textContent = `Error verifying OTP: ${error.message}`;
        }
      }
    });
  });
};

export { openOTPEmailSignupModal };
