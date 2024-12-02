import {
  getDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../../firebaseconfig.js";
import { renderReviewModalHTML } from "./renderReviewModalHTML.js";

export async function showReviewModal(orderId) {
  // Reference the document in both collections
  const receivedOrderRef = doc(db, "receivedOrders", orderId);

  const receivedOrderDoc = await getDoc(receivedOrderRef);

  // Check if the document exists in either collection
  if (receivedOrderDoc.exists()) {
    const orderData = receivedOrderDoc.data();
    renderReviewModalHTML(orderData, orderId);
    // Proceed with the data from paidOrders
  } else {
    console.log("Order not found in either collection.");
    // Handle the case where the document is not found
    alert("No order found with that id.");
  }
}
