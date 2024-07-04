// generateMenu.js

import { collection, query, onSnapshot, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";

function generateListItems(category) {
    let categoryContainer = document.getElementById(category);

    if (!categoryContainer) {
        console.error(`Element with ID '${category}' not found.`);
        return;
    }

    // Clear the existing list items
    categoryContainer.innerHTML = '';

    // Query based on category
    const readQuery = query(collection(db, 'products'), where('category', '==', category));
    onSnapshot(readQuery, (querySnapshot) => {
        querySnapshot.forEach((doc) => {
            const menuData = doc.data();

            const itemContainer = document.createElement("a");
            itemContainer.classList.add("group", "cursor-pointer", "bg-transparent", "transition-all", "duration-500", "border-2", "border-gray-400", "hover:bg-yellow-500", "hover:border-yellow-500", "transform", "hover:scale-105");
            itemContainer.setAttribute("data-menu-id", doc.id); // Set the data-menu-id attribute

            itemContainer.innerHTML = `
                <div id="product-image" class="relative w-full overflow-hidden aspect-square">
                    <img src="${menuData.menuImageURL}" alt="" class="w-full h-auto object-cover">
                </div>
                <div class="mt-3 bg-gray-300 border-t-2 border-gray-400 hover:border-yellow-500">
                    <dt id="product-name" class="font-bold text-sm sm:text-md text-center leading-6 sm:leading-8 text-black transition-all duration-500">${menuData.menuName}</dt>
                    <div class="flex items-center justify-center mt-1 sm:mt-2">
                        <h6 id="product-price" class="font-extrabold font-sans text-sm sm:text-lg leading-6 sm:leading-8" style="color: #f97316;">₱${menuData.price}</h6>
                        <button class="ml-2 w-20 sm:w-24 bg-yellow-500 text-white rounded-lg text-sm sm:text-lg font-extrabold font-serif hover:bg-blue-500 hover:text-black buy-now-button">Buy Now</button>
                    </div>
                    <dd id="product-description" class="px-3 py-2 mb-auto mt-1 sm:mt-2 text-xs sm:text-sm text-gray-500">
                        ${menuData.description}
                    </dd>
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
            const addToCartButton = itemContainer.querySelector('.add-to-cart-button');
            const buyNowButton = itemContainer.querySelector('.buy-now-button');

            addToCartButton.addEventListener('click', addToCart);
            buyNowButton.addEventListener('click', async () => {
                console.log('Buy Now clicked for menu ID:', doc.id); // Check menu ID
                await handleBuyNow(menuData);
            });
        });
    });
}

async function addToCart(event) {
    const productCard = event.target.closest('a');
    const productName = productCard.querySelector('#product-name').textContent;
    const productPrice = productCard.querySelector('#product-price').textContent.replace('₱', '');
    const productImage = productCard.querySelector('img').src;
    const menuId = productCard.dataset.menuId;

    try {
        // Check if menu item is available
        const response = await fetch('/checkIfMenuAvailable', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ menuId })
        });

        const data = await response.json();
        console.log('Add to Cart response:', data); // Log response data
        if (data.status === 'out_of_stock') {
            alert(data.message);
            return;
        }

        // Construct item object
        const item = {
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        };

        // Add or update item in cart
        const existingItem = cartItems.find(cartItem => cartItem.name === item.name);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push(item);
        }

        // Render and update cart
        renderCartItems();
        updateCartCount();
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        successNotif('Item added to cart!');
    } catch (error) {
        console.error('Error adding to cart:', error);
    }
}

async function handleBuyNow(menuData) {
    const menuId = menuData.id;

    try {
        // Check if menu item is available
        const response = await fetch('/checkIfMenuAvailable', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ menuId })
        });

        const data = await response.json();
        console.log('Buy Now response:', data); // Log response data
        if (data.status === 'out_of_stock') {
            alert(data.message);
            return;
        }

        const item = {
            name: menuData.menuName,
            price: menuData.price,
            image: menuData.menuImageURL,
            quantity: 1
        };

         // Clear existing cart items except the one added via "Buy Now"
         cartItems = [item];

         localStorage.setItem('cartItems', JSON.stringify(cartItems));
         window.location.href = '/view-cart.html';
     } catch (error) {
         console.error('Error handling buy now:', error);
     }
}

export { generateListItems };
