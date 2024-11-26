import {
  updatePassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";

const submitNewUsername = async () => {
  const form = document.getElementById("submitNewUsernameForm");
  const username = document.getElementById("username");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    try {
      console.log("HELLO USERNAME");
    } catch (error) {
      console.error("Error!", error);
    }
  });
};

export { submitNewUsername };
