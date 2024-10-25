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
    return alert(
      "Please fill out all the fields before submitting the report."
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
    document.querySelector('input[name="name"]').value = "";
    document.querySelector('textarea[name="message"]').value = "";
  } catch (error) {
    console.error("Error submitting report:", error);
    alert("Failed to submit the report. Please try again.");
  }
}

// Call the functions to initialize event listeners and populate orders when DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  const user = auth.currentUser;
  if (user) {
    // fetchCompleteOrders(user.uid);
  } else {
    auth.onAuthStateChanged((authUser) => {
      if (authUser) {
        // fetchCompleteOrders(authUser.uid);
      }
    });
  }

  // Add an event listener to the submit button
  document.querySelector("form").addEventListener("submit", submitReport);

  // Close modal button event
  document.getElementById("closeModalButton").addEventListener("click", () => {
    document.getElementById("successModal").classList.add("hidden");
  });
});
