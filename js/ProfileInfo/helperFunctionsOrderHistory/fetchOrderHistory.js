import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  orderBy,
  setDoc,
  updateDoc,
  where,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db, auth } from "../../firebaseconfig.js";
import { updateAndRenderOrders } from "./updateAndRenderOrders.js";

export function fetchOrderHistory(
  userID,
  allOrders,
  user,
  currentPage,
  ordersPerPage
) {
  const paidOrdersRef = collection(db, "paidOrders");
  const codOrdersRef = collection(db, "codOrders");
  const completeOrdersRef = collection(db, "completeOrders");

  // Real-time listener for paidOrders
  const paidOrdersQuery = query(
    paidOrdersRef,
    where("customerID", "==", userID),
    orderBy("createdAt", "desc")
  );
  onSnapshot(paidOrdersQuery, (paidOrdersSnapshot) => {
    // Clear the current list of orders before appending new data
    allOrders = [];
    paidOrdersSnapshot.forEach((doc) => {
      const orderData = { id: doc.id, ...doc.data() };
      allOrders.push(orderData);
    });
    updateAndRenderOrders(allOrders);
  });

  // Real-time listener for codOrders
  const codOrdersQuery = query(
    codOrdersRef,
    where("customerID", "==", userID),
    orderBy("createdAt", "desc")
  );
  onSnapshot(codOrdersQuery, (codOrdersSnapshot) => {
    codOrdersSnapshot.forEach((doc) => {
      const orderData = { id: doc.id, ...doc.data() };
      allOrders.push(orderData);
    });
    updateAndRenderOrders(allOrders);
  });

  // Real-time listener for completeOrders
  const completeOrdersQuery = query(
    completeOrdersRef,
    where("customerID", "==", userID),
    orderBy("createdAt", "desc")
  );
  onSnapshot(completeOrdersQuery, (completeOrdersSnapshot) => {
    completeOrdersSnapshot.forEach((doc) => {
      const orderData = { id: doc.id, ...doc.data() };
      allOrders.push(orderData);
    });
    updateAndRenderOrders(allOrders, user, currentPage, ordersPerPage);
  });
}
