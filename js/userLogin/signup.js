import { fetchRequestComponent } from "../fetchRequestComponent.js";
import { showModal } from "../showModal.js";
import { openOTPEmailSignupModal } from "./openOTPEmailSignupModal.js";

async function customerSignup() {
  const firstName = document.getElementById("firstName").value;
  const lastName = document.getElementById("lastName").value;
  const phoneNumber = document.getElementById("phoneNumber").value;
  const address = document.getElementById("address").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const passwordConfirmation = document.getElementById("confirmPassword").value;

  if (password !== passwordConfirmation) {
    showModal("Password did not match! Please try again!", "error");
    return;
  }

  try {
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

    if (isSuccessful) {
      const createUserResponse = await fetch("/createUser", {
        method: "POST",
        body: JSON.stringify({
          firstName,
          lastName,
          phoneNumber,
          address,
          email,
          password,
        }),
        headers: {
          "Content-Type": "application/json",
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
    showModal(`Error creating account! ${error.message}`, "error");
  }
}

export { customerSignup };
