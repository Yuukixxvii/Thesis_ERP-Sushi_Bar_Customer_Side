import { customerLogin } from "./login.js";

document.addEventListener("DOMContentLoaded", function () {
  const loginBtn = document.getElementById("loginBtn");
  const spinner = document.getElementById("loading-spinner");

  loginBtn.addEventListener("click", async (event) => {
    event.preventDefault(); // Prevent the default form submission behavior

    // Show the spinner
    spinner.classList.remove("hidden");

    try {
      const result = await customerLogin();

      alert("Login successful!");

      // Redirect to Specific User Home Page after a slight delay to show the spinner
      setTimeout(() => {
        window.location.href = "SpecificUserHomePage.html";
      }, 1000); // Adjust delay to your preference
    } catch (e) {
      console.log(e);

      // Check for specific Firebase Auth error codes and customize the alert message
      if (e.code === "auth/user-disabled") {
        alert(
          "Account disabled. Please contact us via email for your concern."
        );
      } else {
        alert("Login failed. Please try again.");
      }
    } finally {
      // Hide the spinner regardless of success or failure
      spinner.classList.add("hidden");
    }
  });
});
