import { getCurrentUserInfo } from "../getCurrentUserInfo.js";
import { renderCartItems } from "../addToCart/helpers/renderCartItems.js";
import { getCartItems } from "./helpers/getCartItems.js";
import {
  emptyCartModal,
  showModal,
} from "../addToCart/helpers/emptyCartModal.js";

document.addEventListener("DOMContentLoaded", async () => {
  const userInfo = await getCurrentUserInfo();

  const cartItems = await getCartItems(userInfo);

  emptyCartModal();
  renderCartItems(cartItems, true);

  document.getElementById("cartButton").onclick = async function (event) {
    const updatedCartItems = await getCartItems(userInfo);

    if (updatedCartItems.length === 0) {
      event.preventDefault(); // Prevent navigation to the cart
      showModal(); // Show the empty cart modal
    } else {
      window.location.href = "view-cart.html"; // Proceed to the cart page if not empty
    }
  };
});
