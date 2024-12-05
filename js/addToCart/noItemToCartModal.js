// Create Modal HTML dynamically
function createModal() {
    // Create the modal structure
    const modal = document.createElement("div");
    modal.id = "emptyCartModal";
    modal.classList.add("hidden", "fixed", "inset-0", "z-50", "flex", "items-center", "justify-center", "bg-black", "bg-opacity-50");
  
    const modalContent = document.createElement("div");
    modalContent.classList.add("bg-white", "rounded-lg", "shadow-lg", "p-6", "space-y-4", "w-80", "text-center");
  
    const modalHeader = document.createElement("h2");
    modalHeader.classList.add("text-xl", "font-bold");
    modalHeader.innerText = "Cart is Empty";
  
    const modalMessage = document.createElement("p");
    modalMessage.classList.add("text-gray-700");
    modalMessage.innerText = "You cannot proceed to view the cart because it is empty.";
  
    const closeButton = document.createElement("button");
    closeButton.id = "closeModal";
    closeButton.classList.add("bg-yellow-500", "hover:bg-yellow-600", "text-white", "py-2", "px-4", "rounded");
    closeButton.innerText = "OK";
  
    // Append the elements to the modal content
    modalContent.appendChild(modalHeader);
    modalContent.appendChild(modalMessage);
    modalContent.appendChild(closeButton);
  
    // Append modal content to the modal
    modal.appendChild(modalContent);
  
    // Append the modal to the body
    document.body.appendChild(modal);
  
    // Add event listener to close the modal
    closeButton.addEventListener("click", function () {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    });
  }
  
  // Function to show modal
  function showModal() {
    const modal = document.getElementById("emptyCartModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
  
  // Modify cart button behavior
  document.getElementById("cartButton").onclick = function (event) {
    if (cartItems.length === 0) {
      event.preventDefault(); // Prevent navigation to the cart
      showModal(); // Show the empty cart modal
    } else {
      window.location.href = "view-cart.html"; // Proceed to the cart page if not empty
    }
  };
  
  // Call createModal when the script loads
  createModal();