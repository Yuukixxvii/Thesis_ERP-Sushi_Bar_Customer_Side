let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
  let discount = 0;

  function renderCartItems() {
    const cartListView = document.getElementById('cart-list-view');
    cartListView.innerHTML = '';

    cartItems.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.classList.add('rounded-lg', 'border', 'border-gray-200', 'bg-white', 'p-4', 'shadow-sm', 'dark:border-gray-700', 'dark:bg-gray-800', 'md:p-6');
        cartItem.innerHTML = `
            <div class="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0">
                <a href="#" class="shrink-0 md:order-1">
                    <img class="h-20 w-20 dark:hidden" src="${item.image}" alt="Product Image" />
                    <img class="hidden h-20 w-20 dark:block" src="${item.image}" alt="Product Image" />
                </a>

                <label for="counter-input-${index}" class="sr-only">Choose quantity:</label>
                <div class="flex items-center justify-between md:order-3 md:justify-end">
                    <div class="flex items-center">
                        <button type="button" id="decrement-button-${index}" class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700" onclick="updateQuantity(${index}, -1)">
                            <svg class="h-2.5 w-2.5 text-gray-900 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 2">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 1h16" />
                            </svg>
                        </button>
                        <input type="text" id="counter-input-${index}" class="w-10 shrink-0 border-0 bg-transparent text-center text-sm font-medium text-gray-900 focus:outline-none focus:ring-0 dark:text-white" value="${item.quantity}" onchange="updateCartItemQuantity(${index}, this.value)" required />
                        <button type="button" id="increment-button-${index}" class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700" onclick="updateQuantity(${index}, 1)">
                            <svg class="h-2.5 w-2.5 text-gray-900 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 18">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 1v16M1 9h16" />
                            </svg>
                        </button>
                    </div>
                    <div class="text-end md:order-4 md:w-32">
                        <p id="item-total-${index}" class="text-base font-bold text-gray-900 dark:text-white">${calculateItemTotal(item)}</p>
                    </div>
                </div>

                <div class="w-full min-w-0 flex-1 space-y-4 md:order-2 md:max-w-md">
                    <a href="#" class="text-base font-medium text-gray-900 hover:underline dark:text-white">${item.name}</a>

                    <div class="flex items-center gap-4">
                        <button type="button" class="inline-flex items-center text-sm font-medium text-red-600 hover:underline dark:text-red-500" onclick="removeItemFromCart(${index})">
                            <svg class="me-1.5 h-5 w-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18 17.94 6M18 18 6.06 6" />
                            </svg>
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
        cartListView.appendChild(cartItem);
    });

    updateSubtotal();
  }

  function updateCartItemQuantity(index, quantity) {
    quantity = parseInt(quantity);
    if (isNaN(quantity) || quantity < 1 || quantity > 99) {
      quantity = 1; // Set to 1 if invalid input
    }
    
    cartItems[index].quantity = quantity;
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    renderCartItems();
  }

  function calculateItemTotal(item) {
      let totalPrice = parseFloat(item.price.replace('₱', '')) * item.quantity;
      return `₱${totalPrice.toFixed(2)}`;
  }

  function updateCartCount() {
    const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
    const cartCountElement = document.getElementById("cartCount");
  
    if (cartCount === 0) {
      cartCountElement.style.display = "none";
    } else {
      cartCountElement.style.display = "flex";
      cartCountElement.textContent = cartCount > 99 ? "99+" : cartCount;
    }
  }

  function updateQuantity(index, delta) {
    const newQuantity = cartItems[index].quantity + delta;
    if (newQuantity >= 1 && newQuantity <= 99) {
      cartItems[index].quantity = newQuantity;
      localStorage.setItem("cartItems", JSON.stringify(cartItems));
      renderCartItems();
    }
  }

  function removeItemFromCart(index) {
      cartItems.splice(index, 1);
      localStorage.setItem('cartItems', JSON.stringify(cartItems));
      renderCartItems();
  }

  function updateSubtotal() {
      let subtotal = cartItems.reduce((sum, item) => sum + parseFloat(item.price.replace('₱', '')) * item.quantity, 0);
      document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
      localStorage.setItem('cartSubtotal', subtotal.toFixed(2));
      updateTotal(subtotal);
  }

  function updateTotal(subtotal) {
      let total = subtotal - discount;
      document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
      localStorage.setItem('cartTotal', total.toFixed(2));
  }

  // Initial render on page load
  renderCartItems();
  
    function applyVoucherCode(event) {
        event.preventDefault();
        let voucherCode = document.getElementById('voucher').value;
  
        if (voucherCode === 'SAVE20') {
            discount = 20;
            updateTotal();
        } else {
            alert('Invalid voucher code. Please try again.');
        }
  
        document.getElementById('voucher').value = ''; // Reset the input field
    }
  
    document.addEventListener('DOMContentLoaded', renderCartItems);
  
    document.addEventListener("DOMContentLoaded", function () {
      cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
      renderCartItems();
      updateCartCount();
  
      // Add event listeners, etc.
  });

 function toggleShoppingCart() {
       var shoppingCart = document.getElementById("shopping-cart");
       shoppingCart.classList.toggle("hidden");
       shoppingCart.classList.toggle("block");
   }

   window.addEventListener('scroll', function() {

 var scrollPosition = window.pageYOffset || document.documentElement.scrollTop;


 var viewportHeight = window.innerHeight;

 
 var threshold = viewportHeight / 2;


 if (scrollPosition > threshold) {
   document.getElementById('footer').style.display = 'block';
 } else {
   document.getElementById('footer').style.display = 'none';
 }
});
document.addEventListener('DOMContentLoaded', function() {
 const carousel = document.querySelector('[data-carousel="slide"]');
 if (carousel) {
   new Carousel(carousel);
 }
});

// Get all dropdown buttons
const dropdownButtons = document.querySelectorAll('[id^="dropdownButton"]');
// Get all dropdown contents
const dropdownContents = document.querySelectorAll('[id^="dropdownContent"]');
// Get all main content sections
const mainContents = document.querySelectorAll('[id^="mainContent"]');

// Function to hide all dropdown contents
function hideAllDropdowns() {
    dropdownContents.forEach(content => {
        content.classList.remove('show');
    });
    mainContents.forEach(content => {
        content.classList.add('hidden');
    });
}

// Add click event listener to each dropdown button
dropdownButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        // Hide all dropdowns and main contents first
        hideAllDropdowns();
        
        // Show the clicked dropdown content
        dropdownContents[index].classList.add('show');
        
        // Show the corresponding main content
        mainContents[index].classList.remove('hidden');
    });
});

// Create Modal HTML dynamically
function createModal() {
    // Create the modal structure
    const modal = document.createElement("div");
    modal.id = "emptyCartModal";
    modal.classList.add("hidden", "fixed", "inset-0", "z-50", "flex", "items-center", "justify-center", "bg-black", "bg-opacity-50");
  
    const modalContent = document.createElement("div");
    modalContent.classList.add("bg-white", "rounded-lg", "shadow-lg", "p-6", "space-y-4", "w-80", "text-center");
  
    const modalHeader = document.createElement("h2");
    modalHeader.classList.add("text-xl", "font-bold");
    modalHeader.innerText = "Cart is Empty";
  
    const modalMessage = document.createElement("p");
    modalMessage.classList.add("text-gray-700");
    modalMessage.innerText = "You cannot proceed to view the cart because it is empty.";
  
    const closeButton = document.createElement("button");
    closeButton.id = "closeModal";
    closeButton.classList.add("bg-yellow-500", "hover:bg-yellow-600", "text-white", "py-2", "px-4", "rounded");
    closeButton.innerText = "OK";
  
    // Append the elements to the modal content
    modalContent.appendChild(modalHeader);
    modalContent.appendChild(modalMessage);
    modalContent.appendChild(closeButton);
  
    // Append modal content to the modal
    modal.appendChild(modalContent);
  
    // Append the modal to the body
    document.body.appendChild(modal);
  
    // Add event listener to close the modal
    closeButton.addEventListener("click", function () {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    });
  }
  
  // Function to show modal
  function showModal() {
    const modal = document.getElementById("emptyCartModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
  
  // Modify cart button behavior
  document.getElementById("cartButton").onclick = function (event) {
    if (cartItems.length === 0) {
      event.preventDefault(); // Prevent navigation to the cart
      showModal(); // Show the empty cart modal
    } else {
      window.location.href = "view-cart.html"; // Proceed to the cart page if not empty
    }
  };
  
  // Call createModal when the script loads
  createModal();