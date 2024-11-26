import { showModal } from "../showModal.js";
import { updatePasswordHandler } from "./updatePassword.js";

document.addEventListener("DOMContentLoaded", function () {
  const ConfirmForm = document.getElementById("ConfirmForm");
  const newPasswordInput = document.getElementById("newPassword");
  const confirmPasswordInput = document.getElementById("confirmPassword");

  ConfirmForm.addEventListener("submit", function (event) {
    // Prevent the default form submission behavior
    event.preventDefault();

    // Check if the passwords match
    if (newPasswordInput.value !== confirmPasswordInput.value) {
      // If passwords don't match, display an error message
      showModal(
        "Passwords do not match. Please make sure the passwords match before proceeding.",
        "error"
      );
    } else {
      updatePasswordHandler(newPasswordInput.value);
      // If passwords match, display a success message and redirect to the next page
    }
  });
});
