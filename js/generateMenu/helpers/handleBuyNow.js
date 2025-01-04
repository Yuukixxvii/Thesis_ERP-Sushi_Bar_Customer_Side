import { renderCartItems } from "../../addToCart/helpers/renderCartItems.js";
import { fetchRequestComponent } from "../../fetchRequestComponent.js";

async function handleBuyNow(cartItems, menuData, userInfo) {
  console.log(menuData);
  const menuId = menuData.id;

  try {
    await fetchRequestComponent(menuId, "POST", "/buyNowCartAction", userInfo);

    // cartItems = [item];

    window.location.href = "/view-cart.html";
  } catch (error) {
    console.error("Error handling buy now:", error);
  }
}

export { handleBuyNow };
