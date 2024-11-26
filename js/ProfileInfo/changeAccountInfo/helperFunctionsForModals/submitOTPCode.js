import {
  PhoneAuthProvider,
  reauthenticateWithCredential,
  updatePhoneNumber,
  signInWithCredential,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";

const submitOTPCode = async (verificationId, user) => {
  try {
    const codeInput = document.getElementById("verificationCode"); // Add an input field for the verification code
    const verificationCode = codeInput.value;

    // Step 2: Ask the user to enter the verification code (which you've already captured in `verificationCode` input)
    const credential = PhoneAuthProvider.credential(
      verificationId,
      verificationCode
    );

    // Step 3: Reauthenticate with the new phone number
    await reauthenticateWithCredential(user, credential);

    // Step 4: Update the phone number
    await updatePhoneNumber(user, credential);
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { submitOTPCode };
