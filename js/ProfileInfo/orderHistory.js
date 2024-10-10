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
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from "../firebaseconfig.js";

document.addEventListener("DOMContentLoaded", async () => {
  const ordersContainer = document.getElementById("order-history-tbody");
  const modal = document.getElementById("order-details-modal");
  const modalContent = document.getElementById("order-details-content");
  const closeModalButton = document.getElementById("close-modal");
  const searchInput = document.getElementById("search-input");
  const previousPageButton = document.getElementById("previous-page");
  const nextPageButton = document.getElementById("next-page");
  const currentPageSpan = document.getElementById("current-page");
  const totalPagesSpan = document.getElementById("total-pages");

  let currentPage = 1;
  const ordersPerPage = 4;
  let filteredOrders = [];
  let selectedRating = null;
  // Combine both results
  let allOrders = [];

  function fetchOrderHistory(userID) {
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
      updateAndRenderOrders(allOrders);
    });
  }

  function updateAndRenderOrders(allOrders) {
    // Ensure the orders are sorted by createdAt
    allOrders.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
    const filteredOrders = allOrders;
    renderOrders(filteredOrders);
  }

  function renderOrders(filteredOrders) {
    const startIndex = (currentPage - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    const ordersToDisplay = filteredOrders.slice(startIndex, endIndex);

    ordersToDisplay.forEach((orderData) => {
      const deliveredStatusChecker =
        (orderData.orderType === "Pickup" &&
          orderData.orderStatus !== "Ready for Pickup") ||
        (orderData.orderType === "Delivery" &&
          orderData.orderStatus !== "Delivered");

      const orderRow = document.querySelector(
        `[data-order-id='${orderData.id}']`
      );

      // Check if the order row already exists
      if (orderRow) {
        // Update the existing row
        orderRow.innerHTML = `
        <td class="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">
          ${orderData.referenceNumber}
        </td>
        <td class="px-12 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.billingName}
        </td>
        <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.orderStatus}
        </td>
        <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.paymentMethod}
        </td>
        <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ₱${orderData.orderAmount.toLocaleString()}
        </td>
        <td class="px-4 py-4 text-sm">
          <button data-order-id="${
            orderData.id
          }" class="view-details-button px-3 py-1 text-white bg-green-600 rounded-md hover:bg-green-700 transition duration-300">View Details</button>
        </td>
        <td class="px-4 py-4 text-sm">
          <button data-order-id="${
            orderData.id
          }" class="order-received-button ${
          deliveredStatusChecker
            ? "cursor-not-allowed bg-gray-400"
            : "cursor-pointer bg-blue-600 hover:bg-blue-700"
        } px-3 py-1 text-white rounded-md transition duration-300"
          ${deliveredStatusChecker ? "data-disabled='true'" : ""}>
            Order Received
          </button>
        </td>
      `;
      } else {
        // Create a new row if it doesn't exist
        const newRow = document.createElement("tr");
        newRow.setAttribute("data-order-id", orderData.id);
        newRow.innerHTML = `
        <td class="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">
          ${orderData.referenceNumber}
        </td>
        <td class="px-12 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.billingName}
        </td>
        <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.orderStatus}
        </td>
        <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.paymentMethod}
        </td>
        <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ₱${orderData.orderAmount.toLocaleString()}
        </td>
        <td class="px-4 py-4 text-sm">
          <button data-order-id="${
            orderData.id
          }" class="view-details-button px-3 py-1 text-white bg-green-600 rounded-md hover:bg-green-700 transition duration-300">View Details</button>
        </td>
        <td class="px-4 py-4 text-sm">
          <button data-order-id="${
            orderData.id
          }" class="order-received-button ${
          deliveredStatusChecker
            ? "cursor-not-allowed bg-gray-400"
            : "cursor-pointer bg-blue-600 hover:bg-blue-700"
        } px-3 py-1 text-white rounded-md transition duration-300"
          ${deliveredStatusChecker ? "data-disabled='true'" : ""}>
            Order Received
          </button>
        </td>
      `;
        ordersContainer.appendChild(newRow);
      }
    });

    // Re-attach event listeners after rendering
    document.querySelectorAll(".view-details-button").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const orderId = event.target.getAttribute("data-order-id");
        console.log(orderId);
        await showOrderDetails(orderId);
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

        console.log(orderId);
        await markOrderAsReceived(orderId);
        await showReviewModal(orderId);
      });
    });

    updatePagination();
  }

  function updatePagination() {
    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
    totalPagesSpan.textContent = totalPages;
    currentPageSpan.textContent = currentPage;

    previousPageButton.disabled = currentPage === 1;
    nextPageButton.disabled = currentPage === totalPages;
  }

  async function showOrderDetails(orderId) {
    // Find the specific order that matches the orderId
    const order = allOrders.find((order) => order.id === orderId);
    console.log(allOrders);

    if (!order) {
      console.error("Order not found");
      return;
    }

    let orderDetailsHTML = `
      <p class="mb-2"><strong>Reference Number:</strong> ${
        order.referenceNumber
      }</p>
      <p class="mb-2"><strong>Billing Name:</strong> ${order.billingName}</p>
      <p class="mb-2"><strong>Billing Email:</strong> ${order.billingEmail}</p>
      <p class="mb-2"><strong>Order Type:</strong> ${order.orderType}</p>
      <p class="mb-2"><strong>Order Status:</strong> ${order.orderStatus}</p>
      <p class="mb-2"><strong>Payment Method:</strong> ${
        order.paymentMethod
      }</p>
      <p class="mb-2"><strong>Order Amount:</strong> ₱${order.orderAmount.toLocaleString()}</p>
      <p class="mb-2"><strong>Paid At:</strong> ${order.paidAtDate}</p>
      <h3 class="text-lg font-bold mt-4 mb-2">Cart Items:</h3>
  `;

    // Loop through cart items and render them
    order.cartItems.forEach((item) => {
      orderDetailsHTML += `
      <div class="mb-2">
        <p><strong>Item:</strong> ${item.name}</p>
        <p><strong>Price:</strong> ₱${item.price.toLocaleString()}</p>
        <p><strong>Quantity:</strong> ${item.quantity}</p>
      </div>
    `;
    });

    // Insert the HTML into the modal content and show the modal
    modalContent.innerHTML = orderDetailsHTML;
    modal.classList.remove("hidden");
  }

  async function showReviewModal(orderId) {
    const orderDoc = await getDoc(
      doc(db, `customers/${auth.currentUser.uid}/orders/${orderId}`)
    );
    const orderData = orderDoc.data();

    const reviewModal = document.createElement("div");
    reviewModal.classList.add(
      "fixed",
      "inset-0",
      "z-50",
      "flex",
      "items-center",
      "justify-center",
      "bg-black",
      "bg-opacity-50"
    );
    reviewModal.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg max-w-lg mx-auto p-6">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-xl font-bold text-gray-800">Write a Review & Rate Us</h2>
                    <button id="close-review-modal" class="text-gray-600 hover:text-gray-900">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <form id="review-form">
                    <div class="mb-4">
                        <label class="block text-gray-700 font-bold mb-2">Ordered Items:</label>
                        <div class="cart-items">
                            ${orderData.cartItems
                              .map(
                                (item) => `
                                <div class="flex items-center mb-4">
                                    <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-lg mr-4">
                                    <div>
                                        <p class="font-bold text-gray-800">${item.name}</p>
                                        <p class="text-gray-600">Price: ${item.price}</p>
                                        <p class="text-gray-600">Quantity: ${item.quantity}</p>
                                    </div>
                                </div>
                            `
                              )
                              .join("")}
                        </div>
                    </div>
                    <div class="mb-4">
                        <label for="rating" class="block text-gray-700 font-bold mb-2">Rate Our Product:</label>
                        <div id="rating" class="flex space-x-2">
                            ${[1, 2, 3, 4, 5]
                              .map(
                                (i) => `
                                <svg data-value="${i}" class="w-4 h-4 text-gray-300 ms-1 cursor-pointer" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 22 20">
                                    <path d="M20.924 7.625a1.523 1.523 0 0 0-1.238-1.044l-5.051-.734-2.259-4.577a1.534 1.534 0 0 0-2.752 0L7.365 5.847l-5.051.734A1.535 1.535 0 0 0 1.463 9.2l3.656 3.563-.863 5.031a1.532 1.532 0 0 0 2.226 1.616L11 17.033l4.518 2.375a1.534 1.534 0 0 0 2.226-1.617l-.863-5.03L20.537 9.2a1.523 1.523 0 0 0 .387-1.575Z"/>
                                </svg>
                            `
                              )
                              .join("")}
                        </div>
                    </div>
                    <div class="mb-4">
                        <label for="review" class="block text-gray-700 font-bold mb-2">Review(Optional):</label>
                        <textarea id="review" class="w-full px-3 py-2 border border-gray-300 rounded-md" rows="4"></textarea>
                    </div>
                    <button type="submit" class="px-3 py-1 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition duration-300">Submit</button>
                    <button type="button" id="close-review-modal" class="ml-2 px-3 py-1 text-white bg-red-600 rounded-md hover:bg-red-700 transition duration-300">Cancel</button>
                </form>
            </div>
        `;

    document.body.appendChild(reviewModal);

    reviewModal.querySelectorAll("#close-review-modal").forEach((button) => {
      button.addEventListener("click", () => {
        document.body.removeChild(reviewModal);
      });
    });

    reviewModal.querySelectorAll("#rating svg").forEach((star) => {
      star.addEventListener("click", (event) => {
        selectedRating = event.currentTarget.getAttribute("data-value");
        reviewModal.querySelectorAll("#rating svg").forEach((s) => {
          if (s.getAttribute("data-value") <= selectedRating) {
            s.classList.add("text-yellow-300");
            s.classList.remove("text-gray-300");
          } else {
            s.classList.add("text-gray-300");
            s.classList.remove("text-yellow-300");
          }
        });
      });
    });

    reviewModal
      .querySelector("#review-form")
      .addEventListener("submit", async (event) => {
        event.preventDefault();
        const rating = selectedRating ? parseInt(selectedRating) : null;
        const review = reviewModal.querySelector("#review").value;
        const user = auth.currentUser;
        const reviewData = {
          rating: rating,
          review: review || null,
          orderId: orderId,
          userId: user.uid,
          userName: user.displayName || user.email,
          submittedAt: new Date(),
          orderedItems: orderData.cartItems.map((item) => ({
            name: item.name,
            quantity: item.quantity,
          })),
        };

        // Save the review data to Firestore
        await setDoc(doc(db, `reviews/${orderId}`), reviewData);

        document.body.removeChild(reviewModal);
      });
  }

  async function markOrderAsReceived(orderId) {
    const user = auth.currentUser;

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
        orderStatus: "Received",
      });
      // Update orders after marking as received
      await fetchOrderHistory(user.uid);
    } else {
      console.log("Order not found in either collection.");
    }
  }

  closeModalButton.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  previousPageButton.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderOrders();
    }
  });

  nextPageButton.addEventListener("click", () => {
    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderOrders();
    }
  });

  searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase();
    filteredOrders = allOrders.filter((order) =>
      order.referenceNumber.toLowerCase().includes(searchTerm)
    );
    currentPage = 1;
    renderOrders();
  });

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      await fetchOrderHistory(user.uid);
    } else {
      ordersContainer.innerHTML =
        '<tr><td colspan="6" class="text-center text-gray-500 py-4">No orders found.</td></tr>';
    }
  });
});
