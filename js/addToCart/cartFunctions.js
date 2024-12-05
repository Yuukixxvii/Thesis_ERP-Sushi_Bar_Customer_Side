function toggleDrawer() {
  var drawer = document.getElementById("mega-menu-full-image");
  drawer.classList.toggle("hidden");
  drawer.classList.toggle("block");
}

function toggleShoppingCart() {
  var shoppingCart = document.getElementById("shopping-cart");
  shoppingCart.classList.toggle("hidden");
  shoppingCart.classList.toggle("block");
}

// Success Notification function
function successNotif(message) {
  const successModal = document.getElementById("successModal");
  const successMessage = document.getElementById("successMessage");

  successMessage.innerText = message;

  successModal.classList.remove("hidden");
  successModal.classList.add("flex");

  setTimeout(() => {
    successModal.classList.remove("flex");
    successModal.classList.add("hidden");
  }, 3000); // Hide after 3 seconds
}

// Initialize cart items from localStorage

let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
renderCartItems();

function removeItemFromCart(index) {
  cartItems.splice(index, 1);
  localStorage.setItem("cartItems", JSON.stringify(cartItems));
  renderCartItems();
  updateCartCount();
}

function updateQuantity(index, delta) {
  const newQuantity = cartItems[index].quantity + delta;
  if (newQuantity >= 1 && newQuantity <= 99) {
    cartItems[index].quantity = newQuantity;
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    renderCartItems();
  }
}

function renderCartItems() {
  const cartList = document.getElementById("cart-list");
  cartList.innerHTML = "";

  cartItems.forEach((item, index) => {
    const totalItemPrice = parseFloat(item.price) * item.quantity;
    const cartItem = document.createElement("li");
    cartItem.classList.add("py-6", "flex");
    cartItem.innerHTML = `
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
                        <button type="button" class="text-gray-400 hover:text-gray-500" onclick="updateQuantity(${index}, -1)">
                            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 12H6" />
                            </svg>
                        </button>
                        <span id="quantity-${index}" class="text-gray-900">${
      item.quantity
    }</span>
                        <button type="button" class="text-gray-400 hover:text-gray-500" onclick="updateQuantity(${index}, 1)">
                            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12m6-6H6" />
                            </svg>
                        </button>
                    </div>
                    <div class="flex">
                        <button type="button" class="font-medium text-yellow-600 hover:text-yellow-500" onclick="removeItemFromCart(${index})">Remove</button>
                    </div>
                </div>
            </div>
        `;
    cartList.appendChild(cartItem);
  });

  updateSubtotal();
  updateCartCount();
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
//TODO: fix the item.price.replace peso sign error here.
function updateSubtotal() {
  let subtotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  );
  document.getElementById("subtotal").textContent = `₱${subtotal.toFixed(2)}`;
  localStorage.setItem("cartTotal", subtotal.toFixed(2));
  updateTotal(subtotal);
}

function updateTotal(subtotal) {
  let total = subtotal;
  document.getElementById("total").textContent = `₱${total.toFixed(2)}`;
  localStorage.setItem("cartTotal", total.toFixed(2));
}

function successNotif(message) {
  const divSuccessNotif = document.getElementById("successNotif");
  const successText = document.getElementById("successText");

  if (divSuccessNotif.classList.contains("hidden")) {
    divSuccessNotif.classList.remove("hidden");

    // Add initial classes for transition
    divSuccessNotif.classList.add(
      "transition",
      "ease-in-out",
      "delay-150",
      "duration-1000",
      "opacity-0",
      "translate-y-5"
    );

    // Trigger reflow to enable the transition effect
    void divSuccessNotif.offsetWidth;

    // Add a small delay before making it visible for a smoother transition
    setTimeout(() => {
      divSuccessNotif.classList.remove("opacity-0", "translate-y-5");
      divSuccessNotif.classList.add("opacity-100", "translate-y-0");

      // Hide after 2 seconds
      setTimeout(() => {
        divSuccessNotif.classList.remove("opacity-100", "translate-y-0");
        divSuccessNotif.classList.add("opacity-0", "translate-y-5");
        setTimeout(() => {
          divSuccessNotif.classList.add("hidden");
          divSuccessNotif.classList.remove(
            "transition",
            "ease-in-out",
            "delay-150",
            "duration-1000",
            "opacity-0",
            "translate-y-5"
          );
        }, 1000); // Match this duration to the Tailwind duration-1000
      }, 2000); // 2 seconds before starting the exit transition
    }, 150); // Delay before starting the entry transition
  }
  successText.innerText = message;
}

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