export async function showRealTImeTrackingLink(orderId, allOrders) {
  // Find the specific order that matches the orderId
  const modalContent = document.getElementById("order-details-content");
  const modal = document.getElementById("order-details-modal");

  const order = allOrders.find((order) => order.id === orderId);

  const outForDelivery = order.orderStatus === "Out for Delivery";

  let orderDetailsHTML = `
  ${
    outForDelivery
      ? `
      <p class="mb-2"><strong>Driver Name: </strong> ${order.assignedDriver.driverName} </p>
      <p class="mb-2"><strong>Realtime Location:</strong> </p>
      <a href="realTimeDeliveryTracking.html?driverId=${order.assignedDriver.driverId}&referenceNumber=${order.referenceNumber}&customerLat=${order.coordinates.lat}&customerLng=${order.coordinates.lng}" class="text-blue-600 underline" target="_blank">
        Click here to view driver's location
      </a>
`
      : ` <p class="mb-2">No available link. Either the order is not yet Out for Delivery or the order is already delivered / finished.</p>`
  }
`;

  // Insert the HTML into the modal content and show the modal
  modalContent.innerHTML = orderDetailsHTML;
  modal.classList.remove("hidden");
}
