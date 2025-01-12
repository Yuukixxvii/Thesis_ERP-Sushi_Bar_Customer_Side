import { addToCartClient } from "./addToCartClient.js";
import { handleBuyNow } from "./handleBuyNow.js";
import {
  collection,
  query,
  where,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../../firebaseconfig.js";
import { getCartItems } from "./getCartItems.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { showModal } from "../../showModal.js";

const generateListItems = async (category) => {
  // Clear the content of the main container
  const menuContainer = document.getElementById("menuContainer");
  menuContainer.innerHTML = "";

  // Create or find the container for the new category items
  let categoryContainer = document.createElement("div");
  categoryContainer.id = category.replace(/\s+/g, "");
  categoryContainer.classList.add(
    "grid",
    "grid-cols-1",
    "sm:grid-cols-2",
    "lg:grid-cols-4",
    "gap-4",
    "justify-items-center"
  ); // Center items in the grid

  // Add the dynamic category title before the items
  const categoryTitle = document.createElement("h2");
  categoryTitle.className =
    "category-title font-manrope font-bold font-serif italic text-2xl sm:text-3xl lg:text-3xl text-yellow-500 text-center mb-10 sm:mb-10";
  categoryTitle.textContent = category; // Set the category name dynamically

  // Append the title and category container to the main container
  menuContainer.appendChild(categoryTitle);
  menuContainer.appendChild(categoryContainer);

  // Query products based on the selected category
  const readQuery = query(
    collection(db, "products"),
    where("category", "==", category),
    where("status", "==", "approved")
  );

  onSnapshot(readQuery, (querySnapshot) => {
    if (querySnapshot.empty) {
      categoryContainer.innerHTML =
        "<p>No products available for this category.</p>";
      return;
    }

    // Inside the forEach loop
    querySnapshot.forEach((doc) => {
      const menuData = doc.data();

      menuData.id = doc.id;

      const itemContainer = document.createElement("a");
      itemContainer.classList.add(
        "group",
        "cursor-pointer",
        "bg-transparent",
        "transition-all",
        "duration-500",
        "border-2",
        "border-gray-400",
        "hover:bg-yellow-500",
        "hover:border-yellow-500",
        "transform",
        "hover:scale-105",
        "flex",
        "flex-col",
        "items-center", // Center items horizontally
        "p-4" // Add padding around the item
      );
      itemContainer.setAttribute("data-menu-id", doc.id);

      itemContainer.innerHTML = `
      <div class="relative overflow-hidden w-full h-56 max-w-xs">
          <img src="${menuData.menuImageURL}" alt=""
              class="w-full h-full object-cover product-image" style="border: 2px solid gray;">
      </div>
      <div class="mt-3 bg-gray-300 border-2 border-gray-400 hover:border-yellow-500 w-full">
          <dt class="font-bold text-sm sm:text-md text-center leading-6 sm:leading-8 text-black transition-all duration-500">${menuData.menuName}</dt>
          <div class="flex items-center justify-center mt-1 sm:mt-2">
              <h6 class="font-extrabold font-sans text-sm sm:text-lg leading-6 sm:leading-8" style="color: #f97316;">₱${menuData.price}</h6>
              <button class="ml-2 w-20 sm:w-24 bg-yellow-500 text-white rounded-lg text-sm sm:text-lg font-extrabold font-serif hover:bg-blue-500 hover:text-black buy-now-button">Buy Now</button>
          </div>
          <div class="flex items-center justify-center mt-2 mb-4">
              <button class="product-description-button whitespace-nowrap center w-40 sm:w-24 bg-yellow-500 text-white rounded-lg text-sm sm:text-lg font-extrabold font-serif hover:bg-blue-500 hover:text-black" data-description="${menuData.description}">Product Description</button>
          </div>
          <div class="flex items-center justify-center mt-1 sm:mt-2">
              <button class="ml-2 mr-1 w-full sm:w-full bg-green-500 text-white rounded-lg text-sm sm:text-lg font-extrabold font-serif mb-1 sm:mb-2 hover:bg-blue-500 hover:text-black add-to-cart-button flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" class="mr-1 sm:mr-2 h-5 sm:h-6 w-5 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Cart
              </button>
          </div>
      </div>
  `;

      categoryContainer.appendChild(itemContainer);

      // Attach event listeners
      const addToCartButton = itemContainer.querySelector(
        ".add-to-cart-button"
      );
      const buyNowButton = itemContainer.querySelector(".buy-now-button");
      const descriptionButton = itemContainer.querySelector(
        ".product-description-button"
      );
      const closeDescriptionButton = document.querySelector("#close-modal");
      const productImage = itemContainer.querySelector(".product-image");

      // Pass the correct menuData object here
      addToCartButton.addEventListener(
        "click",
        async (event) => await addToCartClient(event, menuData)
      );
      buyNowButton.addEventListener("click", async () => {
        try {
          const userInfo = await getCurrentUserInfo();

          if (!userInfo) {
            return showModal(
              "Please login first to buy this product!",
              "error"
            );
          }

          const cartItems = await getCartItems(userInfo);
          await handleBuyNow(cartItems, menuData, userInfo);
        } catch (error) {
          console.log("Error!", error.message);
          return showModal(`Error! ${error.message}`, "error");
        }
      });

      descriptionButton.addEventListener("click", () => {
        const description = descriptionButton.getAttribute("data-description");
        document.getElementById("modal-description").textContent = description;
        document.getElementById("description-modal").classList.remove("hidden");
      });

      closeDescriptionButton.addEventListener("click", () => {
        document.getElementById("description-modal").classList.add("hidden");
      });

      // Open modal on image click
      productImage.addEventListener("click", () => {
        document.getElementById("modal-product-image").src =
          menuData.menuImageURL;
        document.getElementById("modal-product-name").textContent =
          menuData.menuName;
        document.getElementById(
          "modal-product-price"
        ).textContent = `₱${menuData.price}`;
        document.getElementById("modal-product-description").textContent =
          menuData.description;

        document
          .getElementById("product-overview-modal")
          .classList.remove("hidden");

        document.getElementById("modal-add-to-cart-button").onclick =
          async () =>
            await addToCartClient(
              { target: document.getElementById("modal-add-to-cart-button") },
              menuData
            );
        document.getElementById("modal-buy-now-button").onclick = async () => {
          try {
            const userInfo = await getCurrentUserInfo();

            if (!userInfo) {
              return showModal(
                "Please login first to buy this product!",
                "error"
              );
            }

            const cartItems = await getCartItems(userInfo);
            await handleBuyNow(cartItems, menuData, userInfo);
          } catch (error) {
            console.log("Error!", error.message);
            return showModal(`Error! ${error.message}`, "error");
          }
        };
      });
    });
  });
};

export { generateListItems };
