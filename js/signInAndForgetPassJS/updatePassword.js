import {
  updatePassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../showModal.js";
import { auth } from "../firebaseconfig.js"; // Adjust the path as needed

export async function updatePasswordHandler(newPassword) {
  const user = auth.currentUser;
  if (user) {
    try {
      // Update the password
      await updatePassword(user, newPassword);

      // Notify the user of success
      showModal(
        "Password updated successfully! You will be logged out for security reasons.",
        "success"
      );

      // Log out the user
      await signOut(auth);

      // Redirect the user to the login page or another appropriate page
      window.location.href = "homepage.html";
    } catch (error) {
      console.error("Error updating password:", error);
      showModal("Error updating password: " + error.message, "error");
    }
  } else {
    showModal("No user is currently logged in.", "error");
  }
}
