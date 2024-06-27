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

            const li = document.createElement("li");
            li.classList.add("group", "mt-2");
            li.setAttribute("data-menu-id", doc.id); // Set the data-menu-id attribute
            li.innerHTML = `
                  <div class="overflow-hidden border-2 border-yellow-500 shadow-md transition duration-300 transform-gpu hover:shadow-lg hover:scale-105 h-80 flex flex-col">
                <div class="flex-1 flex items-center justify-center">
                    <img src="${menuData.menuImageURL}" alt="Product Image" class="product-image max-h-full max-w-full transition-transform duration-500 transform-gpu">
                </div>
                <div class="p-2 bg-yellow-500 font-extrabold font-serif transition-all duration-300 border-t border-gray-200">
                    <h3 class="product-name text-sm text-black group-hover:text-black group-hover:underline group-hover:underline-offset-4 cursor-pointer">${menuData.menuName}</h3>
                    <p>
                    <span class="sr-only">Regular Price</span>
                    <span class="product-price tracking-wider text-black">₱${menuData.price}</span>
                    </p>
                </div>
                <div class="absolute inset-0 bg-black bg-opacity-50 opacity-0 flex items-center justify-center transition-opacity duration-300 group-hover:opacity-100">
                    <button class="add-to-cart-button bg-white px-4 py-2 rounded-md text-sm font-medium text-black hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 relative overflow-hidden">
                    Add to Cart
                    </button>
                </div>
                </div>
              <!-- Repeat similar structure for additional product cards, with unique IDs -->
            `;
            categoryContainer.appendChild(li);

            // Attach event listener to the "Add to Cart" button
            const addToCartButton = li.querySelector('.add-to-cart-button');
            addToCartButton.addEventListener('click', addToCart);
        });
    });
}

export { generateListItems };

async function addToCart(event) {
    const productCard = event.target.closest('li');
    const productName = productCard.querySelector('.product-name').textContent;
    const productPrice = productCard.querySelector('.product-price').textContent.replace('₱', '');
    const productImage = productCard.querySelector('.product-image').src;
    const menuId = productCard.dataset.menuId;
    // Fetch request to check stock
    try {
        const response = await fetch('/checkIfMenuAvailable', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ menuId })
        });

        const data = await response.json();

        if (data.status === 'out_of_stock') {
            alert(data.message);
            return;
        }

        const item = {
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        };

        const existingItem = cartItems.find(cartItem => cartItem.name === item.name);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push(item);
        }

        renderCartItems();
        updateCartCount();
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        successNotif('Item added to cart!');
    } catch (error) {
        console.error('Error checking stock:', error);
    }
}
