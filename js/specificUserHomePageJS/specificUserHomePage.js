var glide09 = new Glide('.glide-09', {
    type: 'carousel',
    autoplay: 1,
    animationDuration: 5500,
    animationTimingFunc: 'linear',
    perView: 3,
    classes: {
        activeNav: '[&>*]:bg-slate-700',
    },
    breakpoints: {
        1024: {
            perView: 2
        },
        640: {
            perView: 1,
            gap: 36
        }
    },
});

glide09.mount();

let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        let discount = 0;

        function renderCartItems() {
            const cartListView = document.getElementById('cart-list-view');
            cartListView.innerHTML = '';

            cartItems.forEach((item, index) => {
                const cartItem = document.createElement('div');
                cartItem.classList.add('rounded-lg', 'border', 'border-gray-200', 'bg-white', 'p-4', 'shadow-sm', 'dark:border-gray-700', 'dark:bg-gray-800', 'md:p-6');
                cartItem.innerHTML = `
                    <div class="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0">
                        <a href="#" class="shrink-0 md:order-1">
                            <img class="h-20 w-20 dark:hidden" src="${item.image}" alt="Product Image" />
                            <img class="hidden h-20 w-20 dark:block" src="${item.image}" alt="Product Image" />
                        </a>
        
                        <label for="counter-input-${index}" class="sr-only">Choose quantity:</label>
                        <div class="flex items-center justify-between md:order-3 md:justify-end">
                            <div class="flex items-center">
                                <button type="button" id="decrement-button-${index}" class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700" onclick="updateQuantity(${index}, -1)">
                                    <svg class="h-2.5 w-2.5 text-gray-900 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 2">
                                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 1h16" />
                                    </svg>
                                </button>
                                <input type="text" id="counter-input-${index}" class="w-10 shrink-0 border-0 bg-transparent text-center text-sm font-medium text-gray-900 focus:outline-none focus:ring-0 dark:text-white" value="${item.quantity}" onchange="updateCartItemQuantity(${index}, this.value)" required />
                                <button type="button" id="increment-button-${index}" class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700" onclick="updateQuantity(${index}, 1)">
                                    <svg class="h-2.5 w-2.5 text-gray-900 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 18 18">
                                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 1v16M1 9h16" />
                                    </svg>
                                </button>
                            </div>
                            <div class="text-end md:order-4 md:w-32">
                                <p id="item-total-${index}" class="text-base font-bold text-gray-900 dark:text-white">${calculateItemTotal(item)}</p>
                            </div>
                        </div>
        
                        <div class="w-full min-w-0 flex-1 space-y-4 md:order-2 md:max-w-md">
                            <a href="#" class="text-base font-medium text-gray-900 hover:underline dark:text-white">${item.name}</a>
        
                            <div class="flex items-center gap-4">
                                <button type="button" class="inline-flex items-center text-sm font-medium text-red-600 hover:underline dark:text-red-500" onclick="removeItemFromCart(${index})">
                                    <svg class="me-1.5 h-5 w-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18 17.94 6M18 18 6.06 6" />
                                    </svg>
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                cartListView.appendChild(cartItem);
            });

            updateSubtotal();
        }

        function updateCartItemQuantity(index, quantity) {
            cartItems[index].quantity = parseInt(quantity);
            localStorage.setItem('cartItems', JSON.stringify(cartItems));
            renderCartItems();
        }

        function calculateItemTotal(item) {
            let totalPrice = parseFloat(item.price.replace('₱', '')) * item.quantity;
            return `₱${totalPrice.toFixed(2)}`;
        }

        function updateCartCount() {
            const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
            const cartCountElement = document.getElementById('cartCount');
            if (cartCount === 0) {
                cartCountElement.style.display = 'none';
            } else {
                cartCountElement.style.display = 'flex';
                cartCountElement.textContent = cartCount;
            }
        }

        function updateQuantity(index, delta) {
            cartItems[index].quantity += delta;
            if (cartItems[index].quantity < 1) cartItems[index].quantity = 1;
            localStorage.setItem('cartItems', JSON.stringify(cartItems));
            renderCartItems();
        }

        function removeItemFromCart(index) {
            cartItems.splice(index, 1);
            localStorage.setItem('cartItems', JSON.stringify(cartItems));
            renderCartItems();
        }

        function updateSubtotal() {
            let subtotal = cartItems.reduce((sum, item) => sum + parseFloat(item.price.replace('₱', '')) * item.quantity, 0);
            document.getElementById('subtotal').textContent = `₱${subtotal.toFixed(2)}`;
            localStorage.setItem('cartSubtotal', subtotal.toFixed(2));
            updateTotal(subtotal);
        }

        function updateTotal(subtotal) {
            let total = subtotal - discount;
            document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
            localStorage.setItem('cartTotal', total.toFixed(2));
        }

        function applyVoucherCode(event) {
            event.preventDefault();
            let voucherCode = document.getElementById('voucher').value;

            if (voucherCode === 'SAVE20') {
                discount = 20;
                updateTotal(parseFloat(localStorage.getItem('cartSubtotal')) || 0);
            } else {
                alert('Invalid voucher code. Please try again.');
            }

            document.getElementById('voucher').value = '';
        }

        // Initial render on page load
        document.addEventListener('DOMContentLoaded', function() {
            renderCartItems();
            updateCartCount();
        });

  function applyVoucherCode(event) {
      event.preventDefault();
      let voucherCode = document.getElementById('voucher').value;

      if (voucherCode === 'SAVE20') {
          discount = 20;
          updateTotal();
      } else {
          alert('Invalid voucher code. Please try again.');
      }

      document.getElementById('voucher').value = ''; // Reset the input field
  }

  document.addEventListener('DOMContentLoaded', renderCartItems);

  document.addEventListener("DOMContentLoaded", function () {
    cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    renderCartItems();
    updateCartCount();

    // Add event listeners, etc.
});

function toggleDrawer() {
    var drawer = document.getElementById("mega-menu-full-image");
    drawer.classList.toggle("hidden");
    drawer.classList.toggle("block");
}

function toggleShoppingCart() {
      var shoppingCart = document.getElementById("shopping-cart");
      shoppingCart.classList.toggle("hidden");
      shoppingCart.classList.toggle("block");
  }

  function updateQuantity(itemId, delta) {
      var quantityElement = document.getElementById(`quantity-${itemId}`);
      var quantity = parseInt(quantityElement.innerText);
      if (quantity + delta > 0) {
          quantity += delta;
          quantityElement.innerText = quantity;
          
          var price = parseFloat(document.getElementById(`price-${itemId}`).innerText.substring(1));
          var subtotalElement = document.getElementById('subtotal');
          var subtotal = parseFloat(subtotalElement.innerText.substring(1));
          subtotal += delta * price;
          subtotalElement.innerText = `$${subtotal.toFixed(2)}`;
      }
  }
  window.addEventListener('scroll', function() {

var scrollPosition = window.pageYOffset || document.documentElement.scrollTop;


var viewportHeight = window.innerHeight;


var threshold = viewportHeight / 1;


if (scrollPosition > threshold) {
  document.getElementById('footer').style.display = 'block';
} else {
  document.getElementById('footer').style.display = 'none';
}
});
document.addEventListener('DOMContentLoaded', function() {
const carousel = document.querySelector('[data-carousel="slide"]');
if (carousel) {
  new Carousel(carousel);
}
});