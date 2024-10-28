export const orderHistoryTableData = (orderData) => {
  const deliveredStatusChecker =
    (orderData.orderType === "Pickup" &&
      orderData.orderStatus !== "Ready for Pickup") ||
    (orderData.orderType === "Delivery" &&
      orderData.orderStatus !== "Delivered");

  const cancelOrderChecker =
    orderData.orderStatus !== "Not yet ready for Delivery" &&
    orderData.orderStatus !== "Not yet ready for Pickup";
  var btns = document.querySelectorAll("button");
  var clipboard = new ClipboardJS(btns);

  clipboard.on("success", function (e) {
    const button = e.trigger;
    const svgOld = button.querySelector(".size-2");

    button.focus();

    // Replace the old SVG with the new SVG
    svgOld.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
      <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
`;

    // After 1 second, switch back to the old SVG
    setTimeout(() => {
      const svgNew = button.querySelector(".size-6");
      svgNew.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
      </svg>`;
    }, 2000); // 1 second delay
  });
  return `<td class="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white flex">
          <input
            id="id-${orderData.id}"
            value="${orderData.referenceNumber}"
            readonly
            class=" w-36 bg-transparent text-black border-none cursor-text"
          >
        <button class="btn w-6 h-6" data-clipboard-target="#id-${orderData.id}">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
          </svg>
        </button>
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
          }" class="view-details-button px-3 py-1 text-white bg-green-600 rounded-md hover:bg-green-700 transition duration-300 w-28 h-10">View Details</button>
        </td>
           <td class="px-4 py-4 text-sm">
          <button data-order-id="${
            orderData.id
          }" class="view-realtimelink-button px-3 py-1 text-white bg-green-600 rounded-md hover:bg-green-700 transition duration-300 w-28 h-10">View Link</button>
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
  } px-3 py-1 text-white rounded-md transition duration-300 w-32 h-10"
          ${deliveredStatusChecker ? "data-disabled='true'" : ""}>
            Order Received
          </button>
        </td>
        <td class="px-4 py-4 text-sm">
          <button data-order-id="${orderData.id}" class="cancel-order-button ${
    cancelOrderChecker
      ? "cursor-not-allowed bg-gray-400"
      : "cursor-pointer bg-red-600 hover:bg-red-700"
  } px-3 py-1 text-white rounded-md transition duration-300 w-28 h-10"
          ${cancelOrderChecker ? "data-disabled='true'" : ""}>
            Cancel Order
          </button>
        </td>
        `;
};
