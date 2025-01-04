import { getCartItems } from "../../generateMenu/helpers/getCartItems.js";
import {
  calculateItemTotal,
  removeCartItem,
  updateCartItemQuantity,
} from "../../viewCartFunctions/helpers/updateOrderSummary.js";
import { emptyCartModal, showModal } from "./emptyCartModal.js";
import { menuCartHTML } from "./menuCartHTML.js";
import {
  updateCartCount,
  updateQuantity,
  updateTotal,
} from "./updateTotalAmount.js";
import { viewCartHTML } from "./viewCartHTML.js";

const renderCartItems = (cartItems, notViewCartCall = true) => {
  const cartList = document.getElementById("cart-list");

  cartList.innerHTML = ""; // Clear existing items

  if (!notViewCartCall) {
    const proceedToCheckOutBtn = document.getElementById(
      "proceedToCheckOutBtn"
    );
    const emptyCartMessage = document.getElementById("empty-cart-message");

    // Check if the cart is empty and update UI
    if (cartItems.length === 0) {
      // Disable the button and show a message
      proceedToCheckOutBtn.href = "javascript:void(0)";
      proceedToCheckOutBtn.classList.add("opacity-50", "cursor-not-allowed");
      proceedToCheckOutBtn.classList.remove(
        "hover:bg-yellow-700",
        "hover:text-white"
      );
      emptyCartMessage.classList.remove("hidden"); // Show empty cart message
      return; // Exit early since there's nothing to render
    } else {
      // Enable the button and hide the message
      proceedToCheckOutBtn.href = "checkout.html";
      proceedToCheckOutBtn.classList.remove("opacity-50", "cursor-not-allowed");
      proceedToCheckOutBtn.classList.add(
        "hover:bg-yellow-700",
        "hover:text-white"
      );
      emptyCartMessage.classList.add("hidden"); // Hide empty cart message
    }
  } else {
    // if not from view-cart.html
    document.getElementById("cartButton").onclick = function (event) {
      if (cartItems.length === 0) {
        emptyCartModal();
        event.preventDefault(); // Prevent navigation to the cart
        showModal(); // Show the empty cart modal
      } else {
        window.location.href = "view-cart.html"; // Proceed to the cart page if not empty
      }
    };
  }

  cartItems.forEach((item, index) => {
    const cartItem = notViewCartCall
      ? document.createElement("li")
      : document.createElement("div");

    notViewCartCall
      ? cartItem.classList.add("py-6", "flex")
      : cartItem.classList.add(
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

    const cartItemHTMLString = notViewCartCall
      ? menuCartHTML(item, index)
      : viewCartHTML(item, index, calculateItemTotal);

    cartItem.innerHTML = cartItemHTMLString;
    cartList.appendChild(cartItem);
  });

  // Attach event listeners after rendering HTML
  cartItems.forEach((item, index) => {
    if (notViewCartCall) {
      // Event listeners for Menu.html
      const removeButton = document.getElementById(`removeItemBtn-${index}`);
      const deductButton = document.getElementById(
        `deductQuantityBtn-${index}`
      );
      const addButton = document.getElementById(`addQuantityBtn-${index}`);

      removeButton.addEventListener("click", () => removeItemFromCart(index));
      deductButton.addEventListener("click", () => updateQuantity(index, -1));
      addButton.addEventListener("click", () => updateQuantity(index, 1));

      updateTotal(item.price * item.quantity);
      updateCartCount(cartItems);
    } else {
      // Event listeners for view-cart.html
      const decrementButton = document.querySelector(
        `#cart-list #decrement-button-${index}`
      );
      const incrementButton = document.querySelector(
        `#cart-list #increment-button-${index}`
      );
      const quantityInput = document.querySelector(
        `#cart-list #counter-input-${index}`
      );

      const removeItemButton = document.querySelector(
        `#cart-list #remove-button-${index}`
      );

      decrementButton?.addEventListener("click", () =>
        updateQuantity(cartItems, index, -1)
      );
      incrementButton?.addEventListener("click", () => {
        updateQuantity(cartItems, index, 1);
      });
      quantityInput?.addEventListener("change", (event) => {
        const newValue = parseInt(event.target.value);
        updateCartItemQuantity(cartItems, index, newValue);
      });

      removeItemButton.addEventListener("click", async () => {
        await removeCartItem(cartItems, index);
      });

      // Update the cart's total amount
      updateTotal(
        cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      );
    }

    // Update totals and cart count
  });
};

export { renderCartItems };
