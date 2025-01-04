import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { showModal } from "../../showModal.js";
import { calculateItemTotal } from "../../viewCartFunctions/helpers/updateOrderSummary.js";

function updateSubtotal(cartItems) {
  let subtotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  );
  document.getElementById("subtotal").textContent = `₱${subtotal.toFixed(2)}`;
  updateTotal(subtotal);
}

function updateTotal(subtotal) {
  let total = subtotal;
  document.getElementById("total").textContent = `₱${total.toFixed(2)}`;
}

function updateCartCount(cartItems) {
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartCountElement = document.getElementById("cartCount");

  if (cartCount === 0) {
    cartCountElement.style.display = "none";
  } else {
    cartCountElement.style.display = "flex";
    cartCountElement.textContent = cartCount > 99 ? "99+" : cartCount;
  }
}

async function updateQuantity(cartItems, index, delta) {
  try {
    // delta means increment or decrement (depending on what button the user clicked)
    const newQuantity = cartItems[index].quantity + delta;
    if (newQuantity >= 1 && newQuantity <= 99) {
      cartItems[index].quantity = newQuantity;

      const userInfo = await getCurrentUserInfo();

      const cartItemIdentifier = {
        index,
        newQuantity,
      };

      await fetchRequestComponent(
        cartItemIdentifier,
        "PUT",
        "/updateCartQuantity",
        userInfo
      );

      // Update the quantity in the input field
      const quantityInput = document.getElementById(`counter-input-${index}`);
      if (quantityInput) {
        quantityInput.value = newQuantity;
      }

      // Recalculate the total and update it in the DOM
      const itemTotalElement = document.getElementById(`item-total-${index}`);
      if (itemTotalElement) {
        const newTotal = calculateItemTotal(cartItems[index]);
        itemTotalElement.textContent = newTotal;
      }

      // Update the cart's total amount
      updateTotal(
        cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      );
    }
  } catch (error) {
    console.log("Error!", error.message);
    return showModal(`Error! ${error.message}`, "error");
  }
}

export { updateSubtotal, updateTotal, updateCartCount, updateQuantity };
