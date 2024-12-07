import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db, auth } from "../firebaseconfig.js";
import { fetchRequestComponent } from "../fetchRequestComponent.js";

// Function to create and display a modal
function createModal(message, type) {
  const modalId = `modal-${Date.now()}`;
  const modalHtml = `
    <div id="${modalId}" class="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75 z-50">
      <div class="bg-gradient-to-br from-gray-500 via-gray-400 to-gray-500 rounded-xl p-6 shadow-lg w-96 text-center">
        <h2 class="text-2xl font-bold ${
          type === "success" ? "text-green-600" : "text-red-600"
        } mb-4">
          ${type === "success" ? "✅ Success!" : "⚠️ Error"}
        </h2>
        <p class="text-white mb-6">${message}</p>
        <button id="${modalId}-close" class="px-4 py-2 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-700 transition">
          OK
        </button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHtml);

  const closeModal = () => {
    document.getElementById(modalId).remove();
  };

  document
    .getElementById(`${modalId}-close`)
    .addEventListener("click", closeModal);
}

// Function to submit the report
export async function submitReport(event) {
  event.preventDefault(); // Prevent the default form submission

  const user = auth.currentUser;
  const selectedCategory = document.getElementById("categorySelect");
  const ticketSubject = document.getElementById("ticketSubject");
  const customerName = document.getElementById("customerFullName");
  const emailAddress = document.getElementById("ticketEmailAddress");

  const reportDetails = {
    reportCategory: selectedCategory.value, // Assuming name is used for reportType
    customerName: customerName.value, // Assuming name is used for reportType
    email: emailAddress.value, // Assuming name is used for reportType
    reportDescription: document.querySelector('textarea[name="message"]').value,
    reportSubject: ticketSubject.value,
  };

  // Ensure the required fields are filled
  if (
    !reportDetails.reportCategory ||
    !reportDetails.customerName ||
    !reportDetails.email ||
    !reportDetails.reportDescription ||
    !reportDetails.reportSubject
  ) {
    return createModal(
      "Please fill out all the fields before submitting the report.",
      "error"
    );
  }

  try {
    // Add the report to the "reports" collection in Firestore

    await fetchRequestComponent(
      reportDetails,
      "POST",
      "/addCustomerTicket",
      user
    );

    // Show the success modal
    document.getElementById("successModal").classList.remove("hidden");

    // Clear the form fields after submission
    document.querySelector('textarea[name="message"]').value = "";
  } catch (error) {
    console.error("Error submitting report:", error);
    createModal("Failed to submit the report. Please try again.", "error");
  }
}

// Call the functions to initialize event listeners and populate orders when DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  auth.onAuthStateChanged((authUser) => {
    if (authUser) {
      // fetchCompleteOrders(authUser.uid);
      const customerName = document.getElementById("customerFullName");
      const emailAddress = document.getElementById("ticketEmailAddress");

      customerName.value = authUser.displayName;
      emailAddress.value = authUser.email;
    } else {
      auth.onAuthStateChanged((authUser) => {
        if (authUser) {
          // fetchCompleteOrders(authUser.uid);
          const customerName = document.getElementById("customerFullName");
          const emailAddress = document.getElementById("ticketEmailAddress");

          customerName.value = authUser.displayName;
          emailAddress.value = authUser.email;
        }
      });
    }
  });

  // Add an event listener to the submit button
  document
    .getElementById("ticketFormCustomer")
    .addEventListener("submit", submitReport);

  // Close modal button event
  document.getElementById("closeModalButton").addEventListener("click", () => {
    document.getElementById("successModal").classList.add("hidden");
  });
});
