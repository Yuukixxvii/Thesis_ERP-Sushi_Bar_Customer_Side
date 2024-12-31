import { fetchOrderHistory } from "./fetchOrderHistory.js";
import { auth } from "../../firebaseconfig.js";
import { appCheck } from "./firebaseconfig.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";

export async function markOrderAsCancelled(orderId, user) {
  const userDetails = auth.currentUser;

  let appCheckTokenResponse;

  try {
    appCheckTokenResponse = await getToken(appCheck, /* forceRefresh= */ false);
  } catch (err) {
    // Handle any errors if the token was not retrieved.
    console.log(err);
    return;
  }

  try {
    const response = await fetch("/cancelOrder", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Firebase-AppCheck": appCheckTokenResponse.token,
        Authorization: `Bearer ${user.accessToken}`,
      },
      body: JSON.stringify({
        orderId,
        userDetails,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to cancel the order.");
    }

    // Convert the response to text
    const referenceNumber = await response.text();

    // Replace alert with modal
    showModal(`Order ${referenceNumber} has been cancelled!`);

    // Update orders after marking as received
    fetchOrderHistory(userDetails.uid, user);
  } catch (error) {
    console.error("Error cancelling order:", error);
    return showModal(
      "An error occurred while cancelling the order. Please try again."
    );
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
  modalContainer.className =
    "fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50";

  // Create modal content
  const modalContent = document.createElement("div");
  modalContent.className = "bg-white rounded-lg shadow-lg p-6 w-80";

  // Create message element
  const messageParagraph = document.createElement("p");
  messageParagraph.className = "text-center mb-4 text-gray-800";
  messageParagraph.textContent = message;

  // Create button
  const closeButton = document.createElement("button");
  closeButton.className =
    "bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600";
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
