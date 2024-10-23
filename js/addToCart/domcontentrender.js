import { generateListItems } from "../generateMenu/generateMenu.js";

document.addEventListener("DOMContentLoaded", function () {
  let listOfCategory = {
    promos: "Promos",
    sushiFiesta: "Sushi Fiesta",
    pureCaliforniaMaki: "Pure California Maki",
    makiFiesta: "Maki Fiesta",
    mixSushi: "Mix Sushi",
    pasta: "Pasta",
    siomai: "Siomai",
    sashimi: "Sashimi",
    sidesAndDesserts: "Sides & Desserts",
    sushiCakeLetters: "Sushi Cake Letters",
    sushiCakeNumbers: "Sushi Cake Numbers",
    sushiCakeShapes: "Sushi Cake Shapes",
  };

  // List of category Buttons
  let promosBtn = document.getElementById("promosBtn");
  let pureCaliforniaBtn = document.getElementById("pureCaliforniaBtn");
  let sushiFiestaBtn = document.getElementById("sushiFiestaBtn");
  let makiFiestaBtn = document.getElementById("makiFiestaBtn");
  let mixSushiBtn = document.getElementById("mixSushiBtn");
  let pastaBtn = document.getElementById("pastaBtn");
  let siomaiBtn = document.getElementById("siomaiBtn");
  let sashimiBtn = document.getElementById("sashimiBtn");
  let sidesAndDessertsBtn = document.getElementById("sidesAndDessertsBtn");
  let sushiCakeLetters = document.getElementById("sushiCakeLetters");
  let sushiCakeNumbers = document.getElementById("sushiCakeNumbers");
  let sushiCakeShapes = document.getElementById("sushiCakeShapes");

  // anchor tag click events
  promosBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.promos)
  );
  pureCaliforniaBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.pureCaliforniaMaki)
  );
  sushiFiestaBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.sushiFiesta)
  );
  makiFiestaBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.makiFiesta)
  );
  mixSushiBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.mixSushi)
  );
  pastaBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.pasta)
  );
  siomaiBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.siomai)
  );
  sashimiBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.sashimi)
  );
  sidesAndDessertsBtn.addEventListener("click", () =>
    generateListItems(listOfCategory.sidesAndDesserts)
  );
  sushiCakeLetters.addEventListener("click", () =>
    generateListItems(listOfCategory.sushiCakeLetters)
  );
  sushiCakeNumbers.addEventListener("click", () =>
    generateListItems(listOfCategory.sushiCakeNumbers)
  );
  sushiCakeShapes.addEventListener("click", () =>
    generateListItems(listOfCategory.sushiCakeShapes)
  );

  cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
  renderCartItems();
  updateCartCount(); // Ensure cart count is updated on page load
  // Ensure the cart total is correctly initialized
  let storedTotal = localStorage.getItem("cartTotal");
  if (storedTotal) {
    document.getElementById("subtotal").textContent = `₱${parseFloat(
      storedTotal
    ).toFixed(2)}`;
    updateTotal(parseFloat(storedTotal));
  } else {
    updateSubtotal();
  }

  // Click events when category buttons are clicked
  const openDialogSmButtons = document.querySelectorAll(
    '[data-dialog-target="dialog-sm"]'
  );
  const closeDialogSmButtons = document.querySelectorAll(
    '[data-dialog-close="true"]'
  );
  const modalBackdropSm = document.querySelector(
    '[data-dialog-backdrop="dialog-sm"]'
  );

  // Open dialog event listener
  openDialogSmButtons.forEach((button) => {
    button.addEventListener("click", function () {
      modalBackdropSm.classList.add("active");
    });
  });

  // Close dialog event listener
  closeDialogSmButtons.forEach((button) => {
    button.addEventListener("click", function () {
      modalBackdropSm.classList.remove("active");
    });
  });
});
