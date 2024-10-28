import {
  getDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../../firebaseconfig.js";
import { renderReviewModalHTML } from "./renderReviewModalHTML.js";

export async function showReviewModal(orderId) {
  // Reference the document in both collections
  const paidOrderRef = doc(db, "paidOrders", orderId);
  const codOrderRef = doc(db, "codOrders", orderId);

  console.log(orderId);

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
    // Handle the case where the document is not found
    alert("No order found with that id.");
  }
}
