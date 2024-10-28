import { orderHistoryTableData } from "./htmlString.js";
import { markOrderAsCancelled } from "./markOrderAsCancelled.js";
import { markOrderAsReceived } from "./markOrderAsReceived.js";
import { showOrderDetails } from "./showOrderDetails.js";
import { showRealTImeTrackingLink } from "./showRealTImeTrackingLink.js";
import { showReviewModal } from "./showReviewModal.js";
import { updatePagination } from "./updatePagination.js";

export function renderOrders(filteredOrders, currentPage, ordersPerPage, user) {
  const ordersContainer = document.getElementById("order-history-tbody");
  ordersContainer.innerHTML = ""; // Clear the container before rendering
  const startIndex = (currentPage - 1) * ordersPerPage;
  const endIndex = startIndex + ordersPerPage;
  const ordersToDisplay = filteredOrders.slice(startIndex, endIndex);

  ordersToDisplay.forEach((orderData) => {
    const newRow = document.createElement("tr");
    newRow.setAttribute("data-order-id", orderData.id);
    newRow.innerHTML = orderHistoryTableData(orderData);
    ordersContainer.appendChild(newRow);
  });

  // Re-attach event listeners after rendering
  document.querySelectorAll(".view-details-button").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const orderId = event.target.getAttribute("data-order-id");
      await showOrderDetails(orderId, filteredOrders);
    });
  });

  // Re-attach event listeners after rendering
  document.querySelectorAll(".view-realtimelink-button").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const orderId = event.target.getAttribute("data-order-id");
      await showRealTImeTrackingLink(orderId, filteredOrders);
    });
  });

  document.querySelectorAll(".order-received-button").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const orderId = event.target.getAttribute("data-order-id");
      const isDisabled = event.target.getAttribute("data-disabled");

      // Check if the button is "disabled"
      if (isDisabled) {
        console.log("Order cannot be marked as received due to its status.");
        return; // Exit if it's marked as "disabled"
      }

      await markOrderAsReceived(orderId, user);
      // TODO: fix this show review modal, it does not work.
      await showReviewModal(orderId);
    });
  });
  // click event for cancel order button
  document.querySelectorAll(".cancel-order-button").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const orderId = event.target.getAttribute("data-order-id");
      const isDisabled = event.target.getAttribute("data-disabled");

      // Check if the button is "disabled"
      if (isDisabled) {
        console.log("Order cannot be marked as cancelled due to its status.");
        return; // Exit if it's marked as "disabled"
      }

      await markOrderAsCancelled(orderId, user);
    });
  });

  updatePagination(filteredOrders, currentPage, ordersPerPage);
}
