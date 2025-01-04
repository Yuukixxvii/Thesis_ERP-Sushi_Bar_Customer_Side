const viewCartHTML = (item, index, calculateItemTotal) => {
  const viewCartHTMLCartItems = `
    <div class="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0">
                <a href="#" class="shrink-0 md:order-1">
                    <img class="h-20 w-20 dark:hidden" src="${
                      item.image
                    }" alt="Product Image" />
                    <img class="hidden h-20 w-20 dark:block" src="${
                      item.image
                    }" alt="Product Image" />
                </a>

                <label for="counter-input-${index}" class="sr-only">Choose quantity:</label>
                <div class="flex items-center justify-between md:order-3 md:justify-end">
                    <div class="flex items-center gap-2">
                        <button type="button" id="decrement-button-${index}" class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700">
                            <svg class="h-2.5 w-2.5 text-gray-900 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 2">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 1h16" />
                            </svg>
                        </button>
                        <input type="text" id="counter-input-${index}" class="w-12 h-6 shrink-0  text-center text-sm font-medium text-gray-900 focus:outline-none focus:ring-0 dark:text-white border border-blue-500" value="${
    item.quantity
  }"  required />
                        <button type="button" id="increment-button-${index}" class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700" >
                            <svg class="h-2.5 w-2.5 text-gray-900 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 18">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 1v16M1 9h16" />
                            </svg>
                        </button>
                    </div>
                    <div class="text-end md:order-4 md:w-32 ml-2">
                        <p id="item-total-${index}" class="text-base font-bold text-gray-900 dark:text-white">${calculateItemTotal(
    item
  )}</p>
                    </div>
                </div>

                <div class="w-full min-w-0 flex-1 space-y-4 md:order-2 md:max-w-md">
                    <a href="#" class="text-base font-medium text-gray-900 hover:underline dark:text-white">${
                      item.name
                    }</a>

                    <div class="flex items-center gap-4">
                        <button type="button" id="remove-button-${index}" class="inline-flex items-center text-sm font-medium text-red-600 hover:underline dark:text-red-500" >
                            <svg class="me-1.5 h-5 w-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18 17.94 6M18 18 6.06 6" />
                            </svg>
                            Remove
                        </button>
                    </div>
                </div>
            </div>
    `;

  return viewCartHTMLCartItems;
};

export { viewCartHTML };
