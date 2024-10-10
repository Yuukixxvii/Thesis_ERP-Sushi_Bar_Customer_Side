import { fetchOrderHistory } from "./fetchOrderHistory.js";
import {
  getDoc,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../../firebaseconfig.js";

export async function markOrderAsCancelled(orderId, user) {
  const userDetails = auth.currentUser;

  // Try to find the order in 'paidOrders' collection
  let orderRef = doc(db, `paidOrders/${orderId}`);
  let orderDoc = await getDoc(orderRef);

  // If not found in 'paidOrders', search in 'codOrders'
  if (!orderDoc.exists()) {
    orderRef = doc(db, `codOrders/${orderId}`);
    orderDoc = await getDoc(orderRef);
  }

  // If found, update the order status to 'received'
  if (orderDoc.exists()) {
    await updateDoc(orderRef, {
      orderStatus: "Cancelled by customer",
    });
    // Update orders after marking as received
    fetchOrderHistory(userDetails.uid, user);
  } else {
    console.log("Order not found in either collection.");
  }
}
