import { renderCartItems } from "../addToCart/helpers/renderCartItems.js";
import { getCartItems } from "../generateMenu/helpers/getCartItems.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";

function toggleShoppingCart() {
  var shoppingCart = document.getElementById("shopping-cart");
  shoppingCart.classList.toggle("hidden");
  shoppingCart.classList.toggle("block");
}
document.addEventListener("DOMContentLoaded", async function () {
  const carousel = document.querySelector('[data-carousel="slide"]');
  if (carousel) {
    new Carousel(carousel);
  }

  const userInfo = await getCurrentUserInfo();

  const cartItems = await getCartItems(userInfo);

  renderCartItems(cartItems);
});

const slides = document.querySelectorAll(".carousel-slide");
const dots = document.querySelectorAll("[data-carousel-slide]");
const prevButton = document.querySelector(".carousel-button-prev");
const nextButton = document.querySelector(".carousel-button-next");
let currentSlide = 0;

// Function to show the slide based on the current index
function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.remove("active");
    slide.style.display = i === index ? "block" : "none";
    slide.offsetWidth; // Trigger reflow for the fade-in animation
  });

  slides[index].classList.add("active");

  // Update the active state of the dots
  dots.forEach((dot) => dot.classList.remove("bg-white", "bg-yellow-700")); // Remove previous active classes
  dots[index].classList.add("bg-white"); // Set clicked dot to white
}

// Function to show the next slide
function nextSlide() {
  currentSlide = (currentSlide + 1) % slides.length;
  showSlide(currentSlide);
}

// Function to show the previous slide
function prevSlide() {
  currentSlide = (currentSlide - 1 + slides.length) % slides.length;
  showSlide(currentSlide);
}

// Add event listeners to dots to switch to the respective slide
dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    currentSlide = index;
    showSlide(currentSlide);
  });
});

// Add event listeners to the previous and next buttons
prevButton.addEventListener("click", prevSlide);
nextButton.addEventListener("click", nextSlide);

// Auto-slide every 5 seconds
setInterval(nextSlide, 6000);

// Initial call to show the first slide
showSlide(currentSlide);

// Toggle the visibility of the slidable button
const slidableButton = document.getElementById("slidable-button");
const toggleButton = document.getElementById("toggle-button");

// Trigger the button to slide in when the page loads
window.addEventListener("load", () => {
  setTimeout(() => {
    slidableButton.classList.add("active"); // Slide in the button after the page loads
  }, 1000); // Delay by 1 second after page load (adjust the timing as needed)
});

// When the toggle button is clicked, hide or show the slidable button
toggleButton.addEventListener("click", () => {
  // Toggle the "active" class to show or hide the slidable button
  if (slidableButton.classList.contains("active")) {
    slidableButton.classList.remove("active"); // Slide it back out
    toggleButton.textContent = "Show"; // Change text to "Show" when hidden
  } else {
    slidableButton.classList.add("active"); // Slide it back in
    toggleButton.textContent = "Hide"; // Change text to "Hide" when shown
  }
});

// Get the button
const backToTopButton = document.getElementById("backToTop");

// Show the button when scrolling down 100px from the top
window.onscroll = function () {
  if (
    document.body.scrollTop > 100 ||
    document.documentElement.scrollTop > 100
  ) {
    backToTopButton.style.display = "block"; // Show the button
  } else {
    backToTopButton.style.display = "none"; // Hide the button
  }
};

// When the user clicks the button, scroll to the top
backToTopButton.onclick = function () {
  window.scrollTo({
    top: 0,
    behavior: "smooth", // Smooth scroll
  });
};
