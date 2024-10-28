import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../firebaseconfig.js";
import { fetchOrderHistory } from "./helperFunctionsOrderHistory/fetchOrderHistory.js";

document.addEventListener("DOMContentLoaded", async () => {
  const ordersContainer = document.getElementById("order-history-tbody");
  const modal = document.getElementById("order-details-modal");
  const closeModalButton = document.getElementById("close-modal");

  let currentPage = 1;
  const ordersPerPage = 5;
  // Combine both results
  let allOrders = [];

  closeModalButton.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  await onAuthStateChanged(auth, async (user) => {
    if (user) {
      fetchOrderHistory(user.uid, allOrders, user, currentPage, ordersPerPage);
    } else {
      ordersContainer.innerHTML =
        '<tr><td colspan="6" class="text-center text-gray-500 py-4">No orders found.</td></tr>';
    }
  });
});
