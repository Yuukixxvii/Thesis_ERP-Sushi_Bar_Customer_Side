import { buttonLoader } from "./buttonLoader.js";

const toggleButtonLoadingState = (isLoading) => {
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (isLoading) {
    // Disable the button
    checkoutBtn.disabled = true;
    checkoutBtn.classList.add(
      "opacity-50",
      "cursor-not-allowed",
      "hover:bg-gray-500",
      "bg-gray-500"
    );

    checkoutBtn.classList.remove("hover:bg-yellow-700", "border-yellow-500");
    checkoutBtn.textContent = "";

    // Add loader beside button text
    const spinner = document.createElement("div");
    spinner.id = "spinner";
    spinner.innerHTML = buttonLoader();
    spinner.classList.add("flex", "items-center", "justify-center", "mr-2"); // Add margin
    checkoutBtn.appendChild(spinner);
  } else {
    // Enable the button
    checkoutBtn.disabled = false;
    checkoutBtn.classList.remove("opacity-50", "cursor-not-allowed");

    // Remove the loader
    const spinner = document.getElementById("spinner");
    if (spinner) spinner.remove();
  }
};

export { toggleButtonLoadingState };
