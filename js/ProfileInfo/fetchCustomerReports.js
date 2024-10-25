import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db, auth } from "../firebaseconfig.js";
import { fetchCustomerReports } from "./helperFunctionsCustomerReport/loadCustomerReport.js";
import { openViewResponseModal } from "./helperFunctionsCustomerReport/openViewResponseModal.js";
let lastVisible = null; // To track pagination
let currentSearchTerm = ""; // To hold the current search term
import { setIsSending } from "./helperFunctionsCustomerReport/sendingNewMessage.js";

// Function to fetch customer reports with pagination and search

// Function to open the report modal
window.openReportModal = function (ticketID, reportDescription, submittedAt) {
  document.getElementById("modal-title").innerText = ticketID;
  document.getElementById(
    "modal-report-description"
  ).innerHTML = `<strong>Report Description:</strong> ${reportDescription}`;
  document.getElementById(
    "modal-report-submitted-at"
  ).innerHTML = `<strong>Submitted at:</strong> ${submittedAt}`;

  const modal = document.getElementById("report-modal");
  modal.classList.remove("hidden");
  modal.classList.remove("opacity-0");
  modal.classList.add("animate-fadeIn");

  // Close button for report modal
  document.getElementById("closemodal").onclick = function () {
    closeModal(modal);
  };
};

// Function to close any modal
export function closeModal(modal) {
  modal.classList.add("hidden");
  modal.classList.add("opacity-0");
  modal.classList.remove("animate-fadeIn");
  setIsSending(false);
}

// Ensure clicking outside of modals closes them
window.onclick = function (event) {
  const reportModal = document.getElementById("report-modal");

  if (event.target === reportModal) {
    closeModal(reportModal);
  }
};

// Call the function to fetch reports when the DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  const user = auth.currentUser;
  if (user) {
    fetchCustomerReports(user, lastVisible, currentSearchTerm, 5);
  } else {
    auth.onAuthStateChanged((authUser) => {
      if (authUser) {
        fetchCustomerReports(authUser, lastVisible, currentSearchTerm, 5);
      }
    });
  }
});
