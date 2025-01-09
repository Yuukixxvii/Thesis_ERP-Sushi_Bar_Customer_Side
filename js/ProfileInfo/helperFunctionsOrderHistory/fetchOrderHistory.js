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
import { renderOrders } from "./renderOrders.js";

export function fetchOrderHistory(
  userID,
  allOrders,
  user,
  currentPage,
  ordersPerPage
) {
  const searchInput = document.getElementById("search-input1");
  const previousPageButton = document.getElementById("previous-page");
  const nextPageButton = document.getElementById("next-page1");
  const paidOrdersRef = collection(db, "paidOrders");
  const codOrdersRef = collection(db, "codOrders");
  const receivedOrdersRef = collection(db, "receivedOrders");
  const completedOrdersRef = collection(db, "completeOrders");
  const cancelledOrdersRef = collection(db, "cancelledOrders");

  allOrders = []; // Clear previous orders

  const paidOrdersQuery = query(
    paidOrdersRef,
    where("customerID", "==", userID),
    where("orderStatus", "!=", "Received"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(paidOrdersQuery, (snapshot) => {
    let dataChanged = false; // Track if any data has changed

    snapshot.docChanges().forEach((change) => {
      const orderData = { id: change.doc.id, ...change.doc.data() };

      if (change.type === "added") {
        allOrders.push(orderData);
        dataChanged = true;
      } else if (change.type === "modified") {
        const index = allOrders.findIndex((order) => order.id === orderData.id);
        if (index !== -1) {
          allOrders[index] = orderData;
          dataChanged = true;
        }
      } else if (change.type === "removed") {
        allOrders = allOrders.filter((order) => order.id !== orderData.id);
        dataChanged = true;
      }
    });

    if (dataChanged) {
      currentPage = 1; // Reset to the first page on data changes
      updateAndRenderOrders(allOrders, user, currentPage, ordersPerPage);
    }
  });

  const codOrdersQuery = query(
    codOrdersRef,
    where("customerID", "==", userID),
    where("orderStatus", "!=", "Received"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(codOrdersQuery, (snapshot) => {
    let dataChanged = false;

    snapshot.docChanges().forEach((change) => {
      const orderData = { id: change.doc.id, ...change.doc.data() };

      if (change.type === "added") {
        allOrders.push(orderData);
        dataChanged = true;
      } else if (change.type === "modified") {
        const index = allOrders.findIndex((order) => order.id === orderData.id);
        if (index !== -1) {
          allOrders[index] = orderData;
          dataChanged = true;
        }
      } else if (change.type === "removed") {
        allOrders = allOrders.filter((order) => order.id !== orderData.id);
        dataChanged = true;
      }
    });

    if (dataChanged) {
      currentPage = 1; // Reset to the first page on data changes
      updateAndRenderOrders(allOrders, user, currentPage, ordersPerPage);
    }
  });

  const receivedOrdersQuery = query(
    receivedOrdersRef,
    where("customerID", "==", userID),
    orderBy("createdAt", "desc")
  );

  onSnapshot(receivedOrdersQuery, (snapshot) => {
    let dataChanged = false;

    snapshot.docChanges().forEach((change) => {
      const orderData = { id: change.doc.id, ...change.doc.data() };

      if (change.type === "added") {
        allOrders.push(orderData);
        dataChanged = true;
      } else if (change.type === "modified") {
        const index = allOrders.findIndex((order) => order.id === orderData.id);
        if (index !== -1) {
          allOrders[index] = orderData;
          dataChanged = true;
        }
      } else if (change.type === "removed") {
        allOrders = allOrders.filter((order) => order.id !== orderData.id);
        dataChanged = true;
      }
    });

    if (dataChanged) {
      currentPage = 1; // Reset to the first page on data changes
      updateAndRenderOrders(allOrders, user, currentPage, ordersPerPage);
    }
  });

  const cancelledOrdersQuery = query(
    cancelledOrdersRef,
    where("customerID", "==", userID),
    orderBy("createdAt", "desc")
  );

  onSnapshot(cancelledOrdersQuery, (snapshot) => {
    let dataChanged = false; // Track if any data has changed

    snapshot.docChanges().forEach((change) => {
      const orderData = { id: change.doc.id, ...change.doc.data() };

      if (change.type === "added") {
        allOrders.push(orderData);
        dataChanged = true;
      } else if (change.type === "modified") {
        const index = allOrders.findIndex((order) => order.id === orderData.id);
        if (index !== -1) {
          allOrders[index] = orderData;
          dataChanged = true;
        }
      } else if (change.type === "removed") {
        allOrders = allOrders.filter((order) => order.id !== orderData.id);
        dataChanged = true;
      }
    });

    if (dataChanged) {
      currentPage = 1; // Reset to the first page on data changes
      updateAndRenderOrders(allOrders, user, currentPage, ordersPerPage);
    }
  });

  const completeOrdersQuery = query(
    completedOrdersRef,
    where("customerID", "==", userID),
    orderBy("createdAt", "desc")
  );

  onSnapshot(completeOrdersQuery, (snapshot) => {
    let dataChanged = false;

    snapshot.docChanges().forEach((change) => {
      const orderData = { id: change.doc.id, ...change.doc.data() };

      if (change.type === "added") {
        allOrders.push(orderData);
        dataChanged = true;
      } else if (change.type === "modified") {
        const index = allOrders.findIndex((order) => order.id === orderData.id);
        if (index !== -1) {
          allOrders[index] = orderData;
          dataChanged = true;
        }
      } else if (change.type === "removed") {
        allOrders = allOrders.filter((order) => order.id !== orderData.id);
        dataChanged = true;
      }
    });

    if (dataChanged) {
      currentPage = 1; // Reset to the first page on data changes
      updateAndRenderOrders(allOrders, user, currentPage, ordersPerPage);
    }
  });

  previousPageButton.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderOrders(allOrders, currentPage, ordersPerPage);
    }
  });

  nextPageButton.addEventListener("click", () => {
    const totalPages = Math.ceil(allOrders.length / ordersPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderOrders(allOrders, currentPage, ordersPerPage);
    }
  });

  searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase();

    const filteredOrders = allOrders.filter((order) => {
      const fieldsToSearch = [
        order.referenceNumber,
        order.orderStatus,
        order.assignedDriver.driverName,
        order.orderType,
        order.paymentMethod,
        order.paymentStatus,
        order.branch,

        // Add other fields you'd like to include in the search
      ];

      return fieldsToSearch.some(
        (field) => field && field.toLowerCase().includes(searchTerm)
      );
    });

    currentPage = 1; // Reset to first page when searching
    renderOrders(filteredOrders, currentPage, ordersPerPage);
  });
}
