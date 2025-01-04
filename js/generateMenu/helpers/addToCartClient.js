import { renderCartItems } from "../../addToCart/helpers/renderCartItems.js";
import { updateCartCount } from "../../addToCart/helpers/updateTotalAmount.js";
import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import { db } from "../../firebaseconfig.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import {
  collection,
  onSnapshot,
  getDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { successNotifCart, successNotifOverview } from "./notifications.js";
import { getCartItems } from "./getCartItems.js";

export async function addToCartClient(event, menuData) {
  const productName = menuData.menuName;
  const productPrice = menuData.price;
  const productImage = menuData.menuImageURL;
  const menuId = menuData.id;

  try {
    // Construct item object
    const item = {
      id: menuId,
      name: productName,
      price: productPrice,
      image: productImage,
      quantity: 1,
    };

    const userInfo = await getCurrentUserInfo();

    // TODO: only sync the local storage here, in the view cart html, rely SOLELY on customerCart collections since its bad to rely on localstorage
    const response = await fetchRequestComponent(
      item,
      "PUT",
      "/addToCart",
      userInfo
    );

    const cartItems = (await getCartItems(userInfo)) || [];

    // Render and update cart
    renderCartItems(cartItems);
    updateCartCount(cartItems);

    // localStorage.setItem("cartItems", JSON.stringify(cartItems));
    if (event.target.closest("#product-overview-modal")) {
      successNotifOverview(); // Show notification for product overview
    } else {
      successNotifCart(); // Show notification for main cart
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
  }
}
