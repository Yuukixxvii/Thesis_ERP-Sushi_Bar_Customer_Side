import {
  updatePassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";

const submitNewAddress = async (user) => {
  const form = document.getElementById("submitNewAddressForm");
  const address = document.getElementById("newAddress");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      if (user.emailVerified !== true) {
        showModal(`Please verify your email first!`);
        return;
      }

      const response = await fetchRequestComponent(
        address.value,
        "PUT",
        "/editCustomerAddress",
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

export { submitNewAddress };
