import {
  PhoneAuthProvider,
  reauthenticateWithCredential,
  updatePhoneNumber,
  signInWithCredential,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";
import { openOTPModal } from "./openOTPModal.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";

function normalizePhoneNumber(phone) {
  if (phone.startsWith("09")) {
    return "+63" + phone.substring(1);
  }
  if (phone.startsWith("+63")) {
    return phone;
  }
}

async function incrementPhoneVerificationCount(user) {
  try {
    const response = await fetchRequestComponent(
      null,
      "PUT",
      "/incrementPhoneVerificationCount",
      user
    );

    return response.canProceed;
  } catch (error) {
    console.log(error);
    return false;
  }
}

const submitNewPhone = async (user) => {
  const form = document.getElementById("submitNewPhoneForm");
  const phoneInput = document.getElementById("newPhoneNumber");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newPhoneNumber = phoneInput.value;

    const canProceed = await incrementPhoneVerificationCount(user);

    if (!canProceed) {
      return showModal(
        "Error! You have reached the maximum phone verification attempts for today.",
        "error"
      );
    }

    try {
      if (user.emailVerified !== true) {
        showModal(`Please verify your email first!`);
        return;
      }
      // Step 1: Send the verification code to the new phone number
      const phoneAuthProvider = new PhoneAuthProvider(auth);
      const verificationId = await phoneAuthProvider.verifyPhoneNumber(
        normalizePhoneNumber(newPhoneNumber),
        window.recaptchaVerifier
      );

      openOTPModal(verificationId, user);
    } catch (error) {
      console.error("Error during phone number change:", error);
      return showModal(`Error: ${error.message}`, "error");
    }
  });
};

export { submitNewPhone };
