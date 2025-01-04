import { renderCartItems } from "../addToCart/helpers/renderCartItems.js";
import { getCartItems } from "../generateMenu/helpers/getCartItems.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";

document.addEventListener("DOMContentLoaded", async () => {
  const userInfo = await getCurrentUserInfo();

  const cartItems = await getCartItems(userInfo);

  renderCartItems(cartItems, false);
});
