import { fetchJobPosting } from "./fetchJobPosting.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../firebaseconfig.js";

document.addEventListener("DOMContentLoaded", async () => {
  await onAuthStateChanged(auth, async (user) => {
    if (user) {
      fetchJobPosting(user);
    } else {
      console.log("Not logged in.");
      window.location.href = "/";
    }
  });
  // Close modal logic
  const jobDescModal = document.getElementById("jobDescription-modal");
  const qualificationsModal = document.getElementById("qualifications-modal");
  const applyForJobModal = document.getElementById("applyForJob-modal");

  const closeModalButton = document.getElementById("closemodal");

  const closeModalQualificationsButton = document.getElementById(
    "closemodalqualifications"
  );

  const closeApplyForJobCloseModalButton = document.getElementById(
    "applyForJobCloseModal"
  );

  closeModalButton.addEventListener("click", () => {
    jobDescModal.classList.add("hidden");
  });

  closeModalQualificationsButton.addEventListener("click", () => {
    qualificationsModal.classList.add("hidden");
  });

  closeApplyForJobCloseModalButton.addEventListener("click", () => {
    applyForJobModal.classList.add("hidden");
  });
});
