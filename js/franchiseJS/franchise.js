function toggleShoppingCart() {
  var shoppingCart = document.getElementById("shopping-cart");
  shoppingCart.classList.toggle("hidden");
  shoppingCart.classList.toggle("block");
}

let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
let discount = 0;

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

function updateCartItemQuantity(index, quantity) {
  quantity = parseInt(quantity);
  if (isNaN(quantity) || quantity < 1 || quantity > 99) {
    quantity = 1; // Set to 1 if invalid input
  }
  
  cartItems[index].quantity = quantity;
  localStorage.setItem("cartItems", JSON.stringify(cartItems));
  renderCartItems();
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
  const cartListView = document.getElementById("cart-list-view");
  cartListView.innerHTML = "";

  cartItems.forEach((item, index) => {
    const cartItem = document.createElement("div");
    cartItem.classList.add(
      "rounded-lg",
      "border",
      "border-gray-200",
      "bg-white",
      "p-4",
      "shadow-sm",
      "dark:border-gray-700",
      "dark:bg-gray-800",
      "md:p-6"
    );
    cartItem.innerHTML = `
      <div class="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0">
        <a href="#" class="shrink-0 md:order-1">
          <img class="h-20 w-20 dark:hidden" src="${item.image}" alt="Product Image" />
          <img class="hidden h-20 w-20 dark:block" src="${item.image}" alt="Product Image" />
        </a>
        <div class="flex items-center justify-between md:order-3 md:justify-end">
          <div class="flex items-center">
            <button type="button" class="decrement-btn" onclick="updateQuantity(${index}, -1)">-</button>
            <input type="text" value="${item.quantity}" onchange="updateCartItemQuantity(${index}, this.value)" required />
            <button type="button" class="increment-btn" onclick="updateQuantity(${index}, 1)">+</button>
          </div>
          <p id="item-total-${index}" class="item-total">${calculateItemTotal(item)}</p>
        </div>
        <a href="#" class="text-base font-medium">${item.name}</a>
      </div>
    `;
    cartListView.appendChild(cartItem);
  });

  updateSubtotal();
}

function calculateItemTotal(item) {
  let totalPrice = parseFloat(item.price.replace("₱", "")) * item.quantity;
  return `₱${totalPrice.toFixed(2)}`;
}

function updateSubtotal() {
  let subtotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price.replace("₱", "")) * item.quantity,
    0
  );
  document.getElementById("subtotal").textContent = `₱${subtotal.toFixed(2)}`;
  localStorage.setItem("cartSubtotal", subtotal.toFixed(2));
  updateTotal(subtotal);
}

function updateTotal(subtotal) {
  let total = subtotal - discount;
  document.getElementById("total").textContent = `₱${total.toFixed(2)}`;
  localStorage.setItem("cartTotal", total.toFixed(2));
}

function applyVoucherCode(event) {
  event.preventDefault();
  let voucherCode = document.getElementById("voucher").value;

  if (voucherCode === "SAVE20") {
    discount = 20;
    updateTotal(parseFloat(localStorage.getItem("cartSubtotal")) || 0);
  } else {
    alert("Invalid voucher code. Please try again.");
  }

  document.getElementById("voucher").value = ""; // Reset input
}

// Initial render on page load
document.addEventListener("DOMContentLoaded", function () {
  renderCartItems();
  updateCartCount();
});
