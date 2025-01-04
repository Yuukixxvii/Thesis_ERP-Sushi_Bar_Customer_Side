const menuCartHTML = (item, index) => {
  const totalItemPrice = parseFloat(item.price) * item.quantity;
  const menuCartHTMLCartItems = `
     <div class="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
        <img src="${
          item.image
        }" alt="Product Image" class="h-full w-full object-cover object-center">
      </div>
      <div class="ml-4 flex-1 flex flex-col">
        <div>
          <div class="flex justify-between text-base font-medium text-gray-900">
            <h3>${item.name}</h3>
            <p class="ml-4">₱${totalItemPrice.toFixed(2)}</p>
          </div>
        </div>
        <div class="flex-1 flex items-end justify-between text-sm">
          <div class="flex items-center space-x-2">
            <button type="button" class="text-gray-400 hover:text-gray-500" id="deductQuantityBtn-${index}" data-index="${index}">
              <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 12H6" />
              </svg>
            </button>
            <span id="quantity-${index}" class="text-gray-900">${
    item.quantity
  }</span>
            <button type="button" class="text-gray-400 hover:text-gray-500" id="addQuantityBtn-${index}" data-index="${index}">
              <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12m6-6H6" />
              </svg>
            </button>
          </div>
          <div class="flex">
            <button type="button" class="font-medium text-yellow-600 hover:text-yellow-500" id="removeItemBtn-${index}" data-index="${index}">
              Remove
            </button>
          </div>
        </div>
      </div>
    `;

  return menuCartHTMLCartItems;
};

export { menuCartHTML };
