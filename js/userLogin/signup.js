import { fetchRequestComponent } from "../fetchRequestComponent.js";
import { showModal } from "../showModal.js";
import { openOTPEmailSignupModal } from "./openOTPEmailSignupModal.js";
import { appCheck } from "../firebaseconfig.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";

async function customerSignup() {
  const firstName = document.getElementById("firstName").value;
  const lastName = document.getElementById("lastName").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const passwordConfirmation = document.getElementById("confirmPassword").value;

  if (password !== passwordConfirmation) {
    showModal("Password did not match! Please try again!", "error");
    return;
  }

  let isLoading = true;
  document.getElementById("registerButton").disabled = true;
  const svgIcon = document.getElementById("registerSVG");

  try {
    svgIcon.classList.remove("hidden");
    svgIcon.classList.add(`${isLoading ? "animate-spin" : ""}`);

    const registerBtn = document.getElementById("registerButton");

    registerBtn.classList.replace("bg-blue-700", "bg-gray-600");
    registerBtn.classList.replace("cursor-pointer", "cursor-not-allowed");
    registerBtn.classList.replace("hover:bg-blue-800", "hover:bg-gray-600");

    // Request OTP for the email
    const response = await fetchRequestComponent(
      email,
      "POST",
      "/requestEmailOTP",
      "user"
    );

    if (response.status !== 200) {
      throw new Error(response.message);
    }

    // Wait until the OTP is successfully verified
    const isSuccessful = await openOTPEmailSignupModal(email);

    let appCheckTokenResponse;

    try {
      appCheckTokenResponse = await getToken(
        appCheck,
        /* forceRefresh= */ false
      );
    } catch (err) {
      // Handle any errors if the token was not retrieved.
      console.log(err);
      return;
    }

    if (isSuccessful) {
      const createUserResponse = await fetch("/createUser", {
        method: "POST",
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
        }),
        headers: {
          "Content-Type": "application/json",
          "X-Firebase-AppCheck": appCheckTokenResponse.token,
        },
      });

      if (!createUserResponse.ok) {
        const errorData = await createUserResponse.json();
        throw new Error(errorData.message);
      }

      const data = await createUserResponse.json();
      showModal(`${data.message}`, "success");

      window.location.href = "/";
    } else {
      showModal(`Email verification failed!`, "error");
    }
  } catch (error) {
    console.error("Error creating account:", error);
    return showModal(`Error creating account! ${error.message}`, "error");
  } finally {
    isLoading = false;
    svgIcon.classList.add("hidden");
    document.getElementById("registerButton").disabled = false;
  }
}

export { customerSignup };
