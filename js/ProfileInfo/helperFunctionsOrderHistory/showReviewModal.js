import { getDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../../firebaseconfig.js";
import { renderReviewModalHTML } from "./renderReviewModalHTML.js";

export async function showReviewModal(orderId) {
  // Reference the document in both collections
  const paidOrderRef = doc(db, "paidOrders", orderId);
  const codOrderRef = doc(db, "codOrders", orderId);

  console.log(orderId);

  try {
    // Attempt to fetch from both collections
    const paidOrderDoc = await getDoc(paidOrderRef);
    const codOrderDoc = await getDoc(codOrderRef);

    // Check if the document exists in either collection
    if (paidOrderDoc.exists()) {
      const orderData = paidOrderDoc.data();
      renderReviewModalHTML(orderData, orderId);
      // Proceed with the data from paidOrders
    } else if (codOrderDoc.exists()) {
      const orderData = codOrderDoc.data();
      renderReviewModalHTML(orderData, orderId);
      // Proceed with the data from codOrders
    } else {
      console.log("Order not found in either collection.");
      // Show modal if the order is not found
      showModal("No order found with that ID.");
    }
  } catch (error) {
    console.error("Error fetching order data:", error);
    showModal("An error occurred while fetching the order. Please try again.");
  }
}

// Function to dynamically create and display the modal
function showModal(message) {
  // Check if a modal already exists, if so, remove it
  const existingModal = document.getElementById("dynamic-modal-container");
  if (existingModal) {
    existingModal.remove();
  }

  // Create modal container
  const modalContainer = document.createElement("div");
  modalContainer.id = "dynamic-modal-container";
  modalContainer.className = "fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50";

  // Create modal content
  const modalContent = document.createElement("div");
  modalContent.className = "bg-white rounded-lg shadow-lg p-6 w-80";

  // Create message element
  const messageParagraph = document.createElement("p");
  messageParagraph.className = "text-center mb-4 text-gray-800";
  messageParagraph.textContent = message;

  // Create button
  const closeButton = document.createElement("button");
  closeButton.className = "bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600";
  closeButton.textContent = "OK";

  // Close modal on button click
  closeButton.addEventListener("click", () => {
    document.body.removeChild(modalContainer);
  });

  // Assemble modal
  modalContent.appendChild(messageParagraph);
  modalContent.appendChild(closeButton);
  modalContainer.appendChild(modalContent);

  // Add modal to the document
  document.body.appendChild(modalContainer);
}
