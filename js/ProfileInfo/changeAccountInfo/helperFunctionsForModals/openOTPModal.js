import { showModal } from "../../../showModal.js";
import {
  PhoneAuthProvider,
  updatePhoneNumber,
  fetchSignInMethodsForEmail,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../../../firebaseconfig.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";

const openOTPModal = async (verificationId, user) => {
  try {
    const modal = document.getElementById("my_modal_1");

    if (!modal) {
      console.error("Modal element not found!");
      return;
    }

    modal.showModal();

    const otpForm = modal.querySelector("form");
    otpForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const otpInputs = [
        document.getElementById("code-1"),
        document.getElementById("code-2"),
        document.getElementById("code-3"),
        document.getElementById("code-4"),
        document.getElementById("code-5"),
        document.getElementById("code-6"),
      ];

      const otpCode = otpInputs.map((input) => input.value).join("");

      if (otpCode.length !== 6 || otpCode.match(/\D/)) {
        showModal("Please enter a valid 6-digit OTP code.", "error");
        return;
      }

      try {
        // Create a credential using the OTP code and verificationId
        const credential = PhoneAuthProvider.credential(
          verificationId,
          otpCode
        );
        // Update the phone number for the current authenticated user
        await updatePhoneNumber(user, credential);
        const response = await fetchRequestComponent(
          user.phoneNumber,
          "PUT",
          "/editUserPhoneNumber",
          user
        );
        showModal(response.message, "success");
        // wait for 1.5s before reloading the page
        setTimeout(() => {
          window.location.reload();
        }, 1500);

        modal.close(); // Close the modal on success
      } catch (error) {
        console.error("Error updating phone number:", error.message);
        // Get the error display element
        const errorElement = document.getElementById("helper-text-error");

        // Set the error message as the content of the element
        if (errorElement) {
          errorElement.textContent =
            "Error updating phone number: " + error.message;
        }
      }
    });
  } catch (error) {
    console.error("Error!:", error.message);
    showModal("Error!" + error.message, "error");
  }
};

export { openOTPModal };
