import { fetchRequestComponent } from "../../../fetchRequestComponent.js";
import { showModal } from "../../../showModal.js";

const openOTPEmailModal = (user, email) => {
  const modal = document.getElementById("my_modal_1");
  if (!modal) return;

  modal.showModal();

  const otpForm = modal.querySelector("form");
  otpForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const otpCode = [...Array(6)]
      .map((_, i) => document.getElementById(`code-${i + 1}`).value)
      .join("");

    if (otpCode.length !== 6) {
      showModal("Invalid OTP. Please try again.", "error");
      return;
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
        user
      );
      if (response.status !== 200) {
        throw new Error(response.message);
      }

      await fetchRequestComponent(email, "PUT", "/editCustomerEmail", user);

      const errorElement = document.getElementById("helper-text-error");

      // Set the error message as the content of the element
      if (errorElement) {
        errorElement.textContent =
          "OTP Verified. Email updated successfully! Please login again using your new email.";
      }

      showModal(
        "OTP Verified. Email updated successfully! Please login again using your new email.",
        "success"
      );

      setTimeout(() => {
        modal.close();

        window.location.reload();
      }, 2000);

      // Submit the new email to /editCustomerEmail
    } catch (error) {
      console.error("Error verifying OTP:", error);
      // Get the error display element
      const errorElement = document.getElementById("helper-text-error");

      // Set the error message as the content of the element
      if (errorElement) {
        errorElement.textContent =
          "Error updating phone number: " + error.message;
      }
    }
  });
};

export { openOTPEmailModal };
