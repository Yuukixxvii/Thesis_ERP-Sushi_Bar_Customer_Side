import { renderCartItems } from "../addToCart/helpers/renderCartItems.js";
import { getCartItems } from "../generateMenu/helpers/getCartItems.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";

const menuSkeletonLoader = (count = 1) => {
  const cartListContainer = document.getElementById("cart-list");

  for (let i = 0; i < count; i++) {
    const skeletonContainer = document.createElement("div");

    skeletonContainer.setAttribute("role", "status");
    skeletonContainer.classList.add(
      "animate-pulse",
      "md:space-y-0",
      "md:flex",
      "md:items-center",
      "status"
    );

    skeletonContainer.innerHTML = `
    <div class="flex items-center justify-center h-48 bg-gray-300 rounded sm:w-96 dark:bg-gray-700">
      <svg class="w-10 h-10 text-gray-200 dark:text-gray-600" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 18">
        <path d="M18 0H2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2Zm-5.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm4.376 10.481A1 1 0 0 1 16 15H4a1 1 0 0 1-.895-1.447l3.5-7A1 1 0 0 1 7.468 6a.965.965 0 0 1 .9.5l2.775 4.757 1.546-1.887a1 1 0 0 1 1.618.1l2.541 4a1 1 0 0 1 .028 1.011Z"/>
      </svg>
    </div>
    <div class="w-full">
      <div class="h-2.5 bg-gray-200 rounded-full dark:bg-gray-700 w-48 mb-4"></div>
      <div class="h-2 bg-gray-200 rounded-full dark:bg-gray-700 max-w-[480px] mb-2.5"></div>
      <div class="h-2 bg-gray-200 rounded-full dark:bg-gray-700 mb-2.5"></div>
      <div class="h-2 bg-gray-200 rounded-full dark:bg-gray-700 max-w-[440px] mb-2.5"></div>
    </div>
    <span class="sr-only">Loading...</span>
    `;

    cartListContainer.appendChild(skeletonContainer);
  }
};

const removeSkeletonLoader = () => {
  const skeletons = document.querySelectorAll(".status");
  skeletons.forEach((skeleton) => skeleton.remove());
};

document.addEventListener("DOMContentLoaded", async () => {
  const cartListContainer = document.getElementById("cart-list");
  if (!cartListContainer) return console.error("Cart list container not found");

  let loading = true;
  try {
    if (loading) {
      // Initial render with a default number of skeletons while data loads
      menuSkeletonLoader(1);
    }

    const userInfo = await getCurrentUserInfo();
    const cartItems = await getCartItems(userInfo);

    // Update skeleton loader to match the actual number of cart items
    removeSkeletonLoader(); // Clear existing skeletons
    menuSkeletonLoader(cartItems.length);

    // Simulate a delay for better UX (optional)
    setTimeout(() => {
      removeSkeletonLoader(); // Clear skeletons before rendering the actual items
      renderCartItems(cartItems, false);
    }, 1000); // 1-second delay
  } catch (error) {
    console.error("An error occurred while loading cart items:", error);
    removeSkeletonLoader();
    cartListContainer.innerHTML = `<p class="text-red-500">Failed to load cart items. Please try again later.</p>`;
  } finally {
    loading = false;
  }
});
