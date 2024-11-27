import { customerSignInGoogle } from "./customerSignInGoogle.js";
import { customerLogin } from "./login.js";
import { auth } from "../firebaseconfig.js";
import {
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const provider = new GoogleAuthProvider();

document.addEventListener("DOMContentLoaded", function () {
  const loginBtn = document.getElementById("loginBtn");
  const googleBtn = document.getElementById("signInGoogle");

  loginBtn.addEventListener("click", async (event) => {
    event.preventDefault(); // Prevent the default form submission behavior

    // Show the spinner within the modal and disable the button
    showLoginModal("Logging in, please wait...", "info", true);

    try {
      const result = await customerLogin();

      // Show the success modal after login is successful
      showLoginModal("Login successful!", "success", false, () => {
        // Redirect to SpecificUserHomePage.html only after "OK" is clicked
        window.location.href = "SpecificUserHomePage.html";
      });
    } catch (e) {
      console.log(e);

      // Show the error modal with the appropriate message
      if (e.code === "auth/user-disabled") {
        showLoginModal(
          "Account disabled. Please contact us via email for your concern.",
          "error",
          false
        );
      } else {
        showLoginModal("Login failed. Please try again.", "error", false);
      }
    }
  });

  googleBtn.addEventListener("click", async () => {
    const googleDetailsObject = await signInWithPopup(auth, provider);
    // make a fetch request component to store values
    await customerSignInGoogle(googleDetailsObject);

    window.location.href = "/";
  });

  // Function to display the modal with optional spinner and callback
  function showLoginModal(message, type, showSpinner, callback) {
    // Remove any existing modals first to avoid duplicates
    const existingModal = document.getElementById("login-modal");
    if (existingModal) {
      existingModal.remove();
    }

    const modalHtml = `
        <div id="login-modal" class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div class="bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-400 rounded-3xl p-8 shadow-2xl max-w-sm w-full text-center">
                <h2 class="text-2xl font-bold text-gray-800 mb-4 tracking-wide ${
                  type === "success"
                    ? "text-green-500"
                    : type === "error"
                    ? "text-red-500"
                    : "text-gray-500"
                }">
                    ${
                      type === "success"
                        ? "✅ Success"
                        : type === "error"
                        ? "❌ Error"
                        : "🔄 Processing"
                    }
                </h2>
                <p class="text-gray-800 mb-6">${message}</p>
                ${
                  showSpinner
                    ? ` 
                  <div class="mb-4">
                    <div class="animate-spin h-12 w-12 border-t-4 border-white border-solid rounded-full mx-auto"></div>
                  </div>
                `
                    : ""
                }
                ${
                  !showSpinner
                    ? `<div class="flex justify-center space-x-4">
                         <button id="close-modal" class="px-6 py-2 bg-gray-800 text-white rounded-full font-medium shadow-lg hover:shadow-xl transform hover:scale-105 hover:bg-green-500 hover:text-black transition-all">
                             OK
                         </button>
                       </div>`
                    : ""
                }
            </div>
        </div>
    `;

    // Append modal to the body
    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // Add event listener to close the modal and execute the callback
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) {
      closeModalBtn.addEventListener("click", () => {
        document.getElementById("login-modal").remove(); // Close modal

        if (callback) {
          callback(); // Execute the callback to redirect to the homepage
        }
      });
    }
  }
});
