function trackOrder() {
    const orderNumber = document.getElementById('reference-number').value;

    if (!orderNumber) {
        alert('Please enter a valid reference number');
        return;
    }

    document.getElementById('order-status').innerHTML = `
        <div class="text-center w-full">
            <svg class="animate-spin h-8 w-8 text-yellow-300 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-100" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <p class="neon-text">Tracking your order...</p>
        </div>
    `;

    setTimeout(() => {
        document.getElementById('order-status').innerHTML = `
            <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
            <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                <div class="flex flex-col items-center mb-4">
                    <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                    <p class="font-semibold text-gray-300 text-center md:text-left">Order Placed</p>
                    <p class="text-gray-400 text-sm text-center md:text-left">Placed successfully.</p>
                </div>
                <div class="flex flex-col items-center mb-4">
                    <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                    <p class="font-semibold text-gray-300 text-center md:text-left">Order Processed</p>
                    <p class="text-gray-400 text-sm text-center md:text-left">Processing order.</p>
                </div>
                <div class="flex flex-col items-center mb-4">
                    <div class="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                    <p class="font-semibold text-gray-300 text-center md:text-left">Shipped</p>
                    <p class="text-gray-400 text-sm text-center md:text-left">Order shipped.</p>
                </div>
                <div class="flex flex-col items-center mb-4">
                    <div class="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                    <p class="font-semibold text-gray-300 text-center md:text-left">Out for Delivery</p>
                    <p class="text-gray-400 text-sm text-center md:text-left">Out for delivery.</p>
                </div>
                <div class="flex flex-col items-center mb-4">
                    <div class="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                    <p class="font-semibold text-gray-300 text-center md:text-left">Delivered</p>
                    <p class="text-gray-400 text-sm text-center md:text-left">Order delivered.</p>
                </div>
            </div>
        `;
    }, 2000);
}
function toggleDrawer() {
  var drawer = document.getElementById("mega-menu-full-image");
  drawer.classList.toggle("hidden");
  drawer.classList.toggle("block");
}


window.addEventListener('scroll', function() {

var scrollPosition = window.pageYOffset || document.documentElement.scrollTop;


var viewportHeight = window.innerHeight;


var threshold = viewportHeight / 150;


if (scrollPosition > threshold) {
document.getElementById('footer').style.display = 'block';
} else {
document.getElementById('footer').style.display = 'none';
}


});