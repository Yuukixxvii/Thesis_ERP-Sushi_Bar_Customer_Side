function toggleDrawer() {
    var drawer = document.getElementById("mega-menu-full-image");
    if (drawer) {
        drawer.classList.toggle("hidden");
        drawer.classList.toggle("block");
    }
}

function checkViewport() {
    var drawer = document.getElementById("mega-menu-full-image");
    if (drawer) {
        if (window.innerWidth <= 640) {
            drawer.classList.add("hidden");
            drawer.classList.remove("block");
        } else {
            drawer.classList.remove("hidden");
            drawer.classList.add("block");
        }
    }
}

window.addEventListener('resize', checkViewport);
document.addEventListener('DOMContentLoaded', checkViewport);

function toggleShoppingCart() {
    var shoppingCart = document.getElementById("shopping-cart");
    if (shoppingCart) {
        shoppingCart.classList.toggle("hidden");
        shoppingCart.classList.toggle("block");
    }
}

function toggleDropdown() {
    const dropdownMenu = document.getElementById('dropdown-menu');
    if (dropdownMenu) {
        dropdownMenu.classList.toggle('hidden');
    }
}
