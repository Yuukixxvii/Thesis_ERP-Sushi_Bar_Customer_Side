export const orderHistoryTableData = (orderData) => {
  const deliveredStatusChecker =
    (orderData.orderType === "Pickup" &&
      orderData.orderStatus !== "Ready for Pickup") ||
    (orderData.orderType === "Delivery" &&
      orderData.orderStatus !== "Delivered");

  const cancelOrderChecker =
    orderData.orderStatus !== "Not yet ready for Delivery" &&
    orderData.orderStatus !== "Not yet ready for Pickup";

  console.log(cancelOrderChecker);

  return `<td class="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">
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
         <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.branch}
        </td>
          <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.wantedDate}
        </td>
          <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">
          ${orderData.wantedTime}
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
        <td class="px-4 py-4 text-sm">
          <button data-order-id="${orderData.id}" class="cancel-order-button ${
    cancelOrderChecker
      ? "cursor-not-allowed bg-gray-400"
      : "cursor-pointer bg-red-600 hover:bg-red-700"
  } px-3 py-1 text-white rounded-md transition duration-300"
          ${cancelOrderChecker ? "data-disabled='true'" : ""}>
            Cancel Order
          </button>
        </td>
        `;
};
