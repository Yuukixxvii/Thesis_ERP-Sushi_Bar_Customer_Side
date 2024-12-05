import { fetchOrderHistory } from "./fetchOrderHistory.js";
import {
  getDoc,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db, auth } from "../../firebaseconfig.js";
import { fetchRequestComponent } from "../../fetchRequestComponent.js";

export async function markOrderAsReceived(orderId, user) {
  const userDetails = auth.currentUser;

  // Object to store collection name and orderId
  let collectionObject = {};

  // Try to find the order in 'paidOrders' collection
  let orderRef = doc(db, `paidOrders/${orderId}`);
  let orderDoc = await getDoc(orderRef);

  // If not found in 'paidOrders', search in 'codOrders'
  if (!orderDoc.exists()) {
    orderRef = doc(db, `codOrders/${orderId}`);
    orderDoc = await getDoc(orderRef);
    collectionObject.collectionName = "codOrders";
  } else {
    collectionObject.collectionName = "paidOrders";
  }

  // If found, update the order status to 'received'
  if (orderDoc.exists()) {
    collectionObject.orderId = orderId;

    await updateDoc(orderRef, {
      orderStatus: "Received",
    });

    // Send collectionObject to the server
    await fetchRequestComponent(
      collectionObject,
      "PUT",
      "/migrateToReceivedOrders",
      userDetails
    );
  } else {
    console.log("Order not found in either collection.");
  }
}
