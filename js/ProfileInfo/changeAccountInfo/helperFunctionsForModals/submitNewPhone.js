import {
  PhoneAuthProvider,
  reauthenticateWithCredential,
  updatePhoneNumber,
  signInWithCredential,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";

function normalizePhoneNumber(phone) {
  if (phone.startsWith("09")) {
    return "+63" + phone.substring(1);
  }
  if (phone.startsWith("+63")) {
    return phone;
  }
}

const submitNewPhone = async () => {
  const form = document.getElementById("submitNewPhoneForm");
  const phoneInput = document.getElementById("newPhoneNumber");
  const codeInput = document.getElementById("verificationCode"); // Add an input field for the verification code
  const user = auth.currentUser;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newPhoneNumber = phoneInput.value;
    const verificationCode = codeInput.value;

    try {
      // Step 1: Send the verification code to the new phone number
      const phoneAuthProvider = new PhoneAuthProvider(auth);
      const verificationId = await phoneAuthProvider.verifyPhoneNumber(
        normalizePhoneNumber(newPhoneNumber),
        window.recaptchaVerifier
      );

      // Step 2: Ask the user to enter the verification code (which you've already captured in `verificationCode` input)
      const credential = PhoneAuthProvider.credential(
        verificationId,
        verificationCode
      );

      console.log(credential);

      // Step 3: Reauthenticate with the new phone number
      await reauthenticateWithCredential(user, credential);

      // Step 4: Update the phone number
      await updatePhoneNumber(user, credential);

      showModal("Successfully changed phone number!", "success");
    } catch (error) {
      console.error("Error during phone number change:", error);
      showModal(`Error: ${error.message}`, "error");
    }
  });
};

export { submitNewPhone };
