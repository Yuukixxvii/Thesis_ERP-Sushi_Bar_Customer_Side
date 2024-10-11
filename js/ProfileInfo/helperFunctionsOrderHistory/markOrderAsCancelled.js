import { fetchOrderHistory } from "./fetchOrderHistory.js";

import { auth } from "../../firebaseconfig.js";

export async function markOrderAsCancelled(orderId, user) {
  const userDetails = auth.currentUser;

  const response = await fetch("/cancelOrder", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      orderId,
      userDetails,
    }),
  });
  // Convert the response to text
  const referenceNumber = await response.text();
  alert(`Order ${referenceNumber} has been cancelled!`);

  // Update orders after marking as received
  fetchOrderHistory(userDetails.uid, user);
}
