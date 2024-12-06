export async function showOrderDetails(orderId, allOrders) {
  // Find the specific order that matches the orderId
  const modalContent = document.getElementById("order-details-content");
  const modal = document.getElementById("order-details-modal");

  const order = allOrders.find((order) => order.id === orderId);

  const deliveredChecker =
    order.orderType === "Delivery" &&
    (order.orderStatus === "Delivered" ||
      order.orderStatus === "Complete" ||
      order.orderStatus === "Received");

  const outForDelivery = order.orderStatus === "Out for Delivery";

  let orderDetailsHTML = `
  <p class="mb-2"><strong>Reference Number:</strong> ${
    order.referenceNumber
  }</p>
  ${
    deliveredChecker
      ? `
      <p class="mb-2"><strong>Assigned Driver Name:</strong> ${order.assignedDriver.driverName} </p>
    <p class="mb-2"><strong>Proof of Delivery Image:</strong></p>
    <p>View the image <a href="${order.proofOfDeliveryImage}" target="_blank" class="text-blue-600 underline">here</a>.</p>
  `
      : ""
  }
  ${
    outForDelivery
      ? `
      <p class="mb-2"><strong>Realtime Location:</strong> ${order.assignedDriver.driverName} </p>
      <a href="realTimeDeliveryTracking.html?driverId=${order.assignedDriver.driverId}&referenceNumber=${order.referenceNumber}&customerLat=${order.coordinates.lat}&customerLng=${order.coordinates.lng}" class="text-blue-600 underline" target="_blank">
        View driver's location in real time
      </a>
`
      : ""
  }
  <p class="mb-2"><strong>Billing Name:</strong> ${order.billingName}</p>
  <p class="mb-2"><strong>Billing Email:</strong> ${order.billingEmail}</p>
  <p class="mb-2"><strong>Order Type:</strong> ${order.orderType}</p>
  <p class="mb-2"><strong>Order Status:</strong> ${order.orderStatus}</p>
  <p class="mb-2"><strong>Payment Method:</strong> ${order.paymentMethod}</p>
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
