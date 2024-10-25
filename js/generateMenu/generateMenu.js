// generateMenu.js

import {
  collection,
  query,
  where,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";

function generateListItems(category) {
  console.log(category);

  // Clear the content of the main container
  const menuContainer = document.getElementById("menuContainer");
  menuContainer.innerHTML = "";

  // Create or find the container for the new category items
  let categoryContainer = document.createElement("div");
  categoryContainer.id = category.replace(/\s+/g, '');
  categoryContainer.classList.add("grid", "grid-cols-1", "sm:grid-cols-2", "lg:grid-cols-4", "gap-4", "justify-items-center"); // Center items in the grid

  // Add the dynamic category title before the items
  const categoryTitle = document.createElement("h2");
  categoryTitle.className = "category-title font-manrope font-bold font-serif italic text-2xl sm:text-3xl lg:text-3xl text-yellow-500 text-center mb-10 sm:mb-10";
  categoryTitle.textContent = category; // Set the category name dynamically

  // Append the title and category container to the main container
  menuContainer.appendChild(categoryTitle);
  menuContainer.appendChild(categoryContainer);

  // Query products based on the selected category
  const readQuery = query(
      collection(db, "products"),
      where("category", "==", category)
  );

  onSnapshot(readQuery, (querySnapshot) => {
      if (querySnapshot.empty) {
          categoryContainer.innerHTML = "<p>No products available for this category.</p>";
          return;
      }

      querySnapshot.forEach((doc) => {
          const menuData = doc.data();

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
              <div class="relative overflow-hidden w-full h-56 max-w-xs"> <!-- Set a max width and height -->
                  <img src="${menuData.menuImageURL}" alt=""
                      class="w-full h-full object-cover product-image" style="border: 2px solid gray;"> <!-- Use CSS for the border -->
              </div>
              <div class="mt-3 bg-gray-300 border-2 border-gray-400 hover:border-yellow-500 w-full"> <!-- Full width for text container -->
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
      const productImage = itemContainer.querySelector(".product-image");

      addToCartButton.addEventListener("click", (event) =>
        addToCart(event, menuDataWithID)
      );
      buyNowButton.addEventListener("click", async () => {
        console.log("Buy Now clicked for menu ID:", doc.id); // Check menu ID
        await handleBuyNow(menuData);
      });

      descriptionButton.addEventListener("click", () => {
        const description = descriptionButton.getAttribute("data-description");
        document.getElementById("modal-description").textContent = description;
        document.getElementById("description-modal").classList.remove("hidden");
      });

      // Open modal on image click
      productImage.addEventListener("click", () => {
        // Populate modal with product details
        document.getElementById("modal-product-image").src =
          menuData.menuImageURL;
        document.getElementById("modal-product-name").textContent =
          menuData.menuName;
        document.getElementById(
          "modal-product-price"
        ).textContent = `₱${menuData.price}`;
        document.getElementById("modal-product-description").textContent =
          menuData.description;

        // Show the modal
        document
          .getElementById("product-overview-modal")
          .classList.remove("hidden");

        // Set up the 'Add to Cart' and 'Buy Now' buttons in modal
        document.getElementById("modal-add-to-cart-button").onclick = () =>
          addToCart(
            { target: document.getElementById("modal-add-to-cart-button") },
            menuData
          );
        document.getElementById("modal-buy-now-button").onclick = async () => {
          console.log("Buy Now clicked for menu ID:", doc.id); // Check menu ID
          await handleBuyNow(menuData);
        };
      });
    });
  });
}

// Close modal when clicking the 'X' button
document
  .getElementById("close-overview-modal")
  .addEventListener("click", () => {
    document.getElementById("product-overview-modal").classList.add("hidden");
  });

async function addToCart(event, menuData) {
  const productName = menuData.menuName;
  const productPrice = menuData.price;
  const productImage = menuData.menuImageURL;
  const menuId = menuData.id;

  try {
    //TODO: Removed the check for menu availability since its too illogical, we dont know which branch to order from yet, so we cant check the availability here.
    // Construct item object
    const item = {
      name: productName,
      price: productPrice,
      image: productImage,
      quantity: 1,
    };

    // Add or update item in cart
    const existingItem = cartItems.find(
      (cartItem) => cartItem.name === item.name
    );
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cartItems.push(item);
    }

    // Render and update cart
    renderCartItems();
    updateCartCount();
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    if (event.target.closest("#product-overview-modal")) {
      successNotifOverview(); // Show notification for product overview
    } else {
      successNotifCart(); // Show notification for main cart
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
  }
}
document.getElementById("modal-add-to-cart-button").onclick = () => {
  addToCart(
    { target: document.getElementById("modal-add-to-cart-button") },
    menuData
  );
};

async function handleBuyNow(menuData) {
  const menuId = menuData.id;

  try {
    // Check if menu item is available
    const response = await fetch("/checkIfMenuAvailable", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ menuId }),
    });

    const data = await response.json();
    console.log("Buy Now response:", data); // Log response data
    if (data.status === "out_of_stock") {
      alert(data.message);
      return;
    }

    const item = {
      name: menuData.menuName,
      price: menuData.price,
      image: menuData.menuImageURL,
      quantity: 1,
    };

    // Clear existing cart items except the one added via "Buy Now"
    cartItems = [item];

    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    window.location.href = "/view-cart.html";
  } catch (error) {
    console.error("Error handling buy now:", error);
  }
}

document.getElementById("close-modal").addEventListener("click", function () {
  document.getElementById("description-modal").classList.add("hidden");
});

export { generateListItems };

// Modal pop-up
const modalHTML = `
<div id="description-modal" class="fixed inset-0 hidden z-50 overflow-y-auto bg-black bg-opacity-50">
    <div class="flex items-center justify-center min-h-screen w-96">
        <div class="bg-white rounded-lg p-4 shadow-lg relative">
            <button id="close-modal" class="absolute top-2 right-2 text-gray-500 hover:text-gray-700">&times;</button>
            <h2 class="text-xl font-bold mb-4">Product Description</h2>
            <p id="modal-description" class="text-gray-700"></p>
        </div>
    </div>
</div>
`;

// Append modal HTML to the body
document.body.insertAdjacentHTML("beforeend", modalHTML);

function showNotification(notifId, textId, message) {
  const notif = document.getElementById(notifId);
  const text = document.getElementById(textId);
  text.textContent = message;

  notif.classList.remove("hidden");
  notif.classList.remove("opacity-0");
  notif.classList.add("opacity-100");

  setTimeout(() => {
    notif.classList.remove("opacity-100");
    notif.classList.add("opacity-0");
    setTimeout(() => notif.classList.add("hidden"), 300); // Hide after fade-out transition
  }, 500); // Show for 3 seconds
}

// Call this function for cart success notification
function successNotifCart() {
  showNotification(
    "cart-success-notif",
    "cart-success-text",
    "Item added to cart!"
  );
}

// Call this function for product overview success notification
function successNotifOverview() {
  showNotification(
    "overview-success-notif",
    "overview-success-text",
    "Item added from product overview!"
  );
}

const modal = document.getElementById('product-overview-modal');
const closeModalButton = document.getElementById('close-overview-modal');

// Function to open the modal
function openModal() {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Disable background scroll
}

// Function to close the modal
function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto'; // Re-enable background scroll
}

// Event listener for closing the modal
closeModalButton.addEventListener('click', closeModal);

// Example of opening the modal (you can adjust this to trigger based on your needs)
// document.querySelector('YOUR_TRIGGER_SELECTOR').addEventListener('click', openModal);
