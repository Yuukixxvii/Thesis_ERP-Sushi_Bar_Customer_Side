import { auth } from "../firebaseconfig.js";
import { otpSmoothFocus } from "../ProfileInfo/changeAccountInfo/helperFunctionsForModals/otpSmoothFocus.js";
import { showModal } from "../showModal.js";
import { customerSignInGoogle } from "./customerSignInGoogle.js";
import { customerSignup } from "./signup.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const provider = new GoogleAuthProvider();

document.addEventListener("DOMContentLoaded", () => {
  const registerBtn = document.getElementById("ConfirmForm");

  const signInWithGoogleBtn = document.getElementById("signInWithGoogle");

  otpSmoothFocus();

  registerBtn.addEventListener("submit", (event) => {
    // Prevent the default form submission behavior
    event.preventDefault();

    customerSignup();
  });

  signInWithGoogleBtn.addEventListener("click", async () => {
    try {
      const googleDetailsObject = await signInWithPopup(auth, provider);

      // make a fetch request component to store values
      await customerSignInGoogle(googleDetailsObject);

      window.location.href = "/";
    } catch (error) {
      showModal(`Error! ${error.message}`, "error");
    }
  });
});
