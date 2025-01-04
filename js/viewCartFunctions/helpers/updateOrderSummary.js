import { renderCartItems } from "../../addToCart/helpers/renderCartItems.js";
import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { showModal } from "../../showModal.js";

async function updateCartItemQuantity(cartItems, index, quantity) {
  try {
    quantity = parseInt(quantity);

    if (isNaN(quantity) || quantity < 1 || quantity > 99) {
      quantity = 1; // Set to 1 if invalid input
    }
    cartItems[index].quantity = quantity;

    const newQuantity = quantity;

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

    renderCartItems(cartItems, false);
  } catch (error) {
    console.log("Error!", error.message);
    return showModal(`Error! ${error.message}`, "error");
  }
}

async function removeCartItem(cartItems, index) {
  try {
    const userInfo = await getCurrentUserInfo();

    await fetchRequestComponent(index, "DELETE", "/removeCartItem", userInfo);

    // Update the cartItems array by removing the item at the specified index
    cartItems.splice(index, 1);

    renderCartItems(cartItems, false);
  } catch (error) {
    console.log("Error!", error.message);
    return showModal(`Error! ${error.message}`, "error");
  }
}

function calculateItemTotal(item) {
  let totalPrice = parseFloat(item.price) * item.quantity;
  return `₱${totalPrice.toFixed(2)}`;
}

export { updateCartItemQuantity, calculateItemTotal, removeCartItem };
