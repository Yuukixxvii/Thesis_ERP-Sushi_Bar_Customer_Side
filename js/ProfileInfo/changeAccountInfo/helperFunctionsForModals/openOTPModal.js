import { showModal } from "../../../showModal.js";
import {
  PhoneAuthProvider,
  updatePhoneNumber,
  fetchSignInMethodsForEmail,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../../../firebaseconfig.js";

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

        // Check if the phone number exists on another account

        // Update the phone number for the current authenticated user
        await updatePhoneNumber(user, credential);

        showModal("Phone number updated successfully!", "success");
        modal.close(); // Close the modal on success
      } catch (error) {
        if (error.code === "auth/account-exists-with-different-credential") {
          showModal(
            "This phone number is already associated with another account.",
            "error"
          );
        } else {
          console.error("Error updating phone number:", error.message);
          showModal("Error updating phone number: " + error.message, "error");
        }
      }
    });
  } catch (error) {
    console.error("Error!:", error.message);
    showModal("Error!" + error.message, "error");
  }
};

export { openOTPModal };
