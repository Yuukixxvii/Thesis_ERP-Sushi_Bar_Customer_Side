import { sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";

const sendVerificationEmail = async () => {
  try {
    if (auth.currentUser.emailVerified) {
      showModal(
        "Your email is already verified! You can proceed with the operations below!",
        "error"
      );
      return;
    }

    await sendEmailVerification(auth.currentUser);

    showModal(
      "Verification email sent! Please reload the page after verifying to apply the changes!",
      "success"
    );
  } catch (error) {
    console.error("Error!", error.message);
    showModal(`Error! ${error.message}`, "error");
  }
};

export { sendVerificationEmail };
