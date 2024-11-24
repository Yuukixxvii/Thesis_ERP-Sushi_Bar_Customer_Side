import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../firebaseconfig.js";
import { showModal } from "../showModal.js";

document.addEventListener("DOMContentLoaded", function () {
  const ConfirmForm = document.getElementById("ConfirmForm");
  const email = document.getElementById("email-address");

  ConfirmForm.addEventListener("submit", async function (event) {
    // If you want to perform additional actions before submitting the form,
    // you can add your logic here.

    // For example, you can prevent the default form submission behavior
    // to perform custom actions before submitting the form.
    event.preventDefault();
    try {
      await sendPasswordResetEmail(auth, email.value);
      showModal(
        "Password reset sent to your email! Please follow the instructions there!",
        "success"
      );
    } catch (error) {
      console.error("Error updating password:", error);
      showModal("Error sending password reset!" + error.message);
    }

    // Your navigation logic here
    // For testing purposes, let's log a message to the console

    // Then, manually navigate to the next page using JavaScript
  });
});
