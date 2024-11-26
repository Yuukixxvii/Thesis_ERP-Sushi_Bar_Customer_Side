import { showModal } from "../../../showModal.js";
import {
  PhoneAuthProvider,
  reauthenticateWithCredential,
  updatePhoneNumber,
  signInWithCredential,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";

const openOTPModal = async (verificationId, user) => {
  try {
    // Get the modal element by its ID
    const modal = document.getElementById("my_modal_1");

    if (!modal) {
      console.error("Modal element not found!");
      return;
    }

    // Show the modal
    modal.showModal();

    // Add a listener to the OTP form submission
    const otpForm = modal.querySelector("form");
    otpForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Combine OTP inputs into a single string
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
        // Call Firebase methods to verify OTP
        const credential = PhoneAuthProvider.credential(
          verificationId,
          otpCode
        );

        await reauthenticateWithCredential(user, credential);
        await updatePhoneNumber(user, credential);

        showModal("Phone number updated successfully!", "success");
        modal.close(); // Close the modal on success
      } catch (error) {
        console.error("Error updating phone number:", error.message);
        showModal("Error updating phone number: " + error.message, "error");
      }
    });
  } catch (error) {
    console.error("Error!:", error.message);
    showModal("Error!" + error.message, "error");
  }
};

export { openOTPModal };
