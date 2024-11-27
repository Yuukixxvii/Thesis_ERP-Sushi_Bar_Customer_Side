import { showModal } from "../../../showModal.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";

const submitNewUsername = async (user) => {
  const form = document.getElementById("submitNewUsernameForm");
  const username = document.getElementById("username");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      if (user.emailVerified !== true) {
        showModal(`Please verify your email first!`);
        return;
      }

      const response = await fetchRequestComponent(
        username.value,
        "PUT",
        "/editCustomerUsername",
        user
      );

      showModal(response.message, "success");

      // wait for 1.5s before reloading the page
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error("Error!", error);
      showModal(`Error! ${error.message}`, "error");
    }
  });
};

export { submitNewUsername };
