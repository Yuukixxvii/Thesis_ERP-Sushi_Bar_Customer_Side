export function showModal(message, type, callback = null) {
  // Modal HTML
  const modalHtml = `
    <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div class="bg-gradient-to-r from-yellow-700 via-yellow-600 to-yellow-500 rounded p-8 shadow-2xl max-w-sm w-full text-center bg-yellow-700">
        <h2 class="text-2xl font-bold text-gray-800 mb-4 ${
          type === "success"
            ? "text-green-500"
            : type === "error"
            ? "text-red-500"
            : "text-gray-500"
        }">
          ${
            type === "success"
              ? "✅ Success"
              : type === "error"
              ? "❌ Error"
              : "ℹ️ Info"
          }
        </h2>
        <p class="text-white mb-6">${message}</p>
        <div class="flex justify-center space-x-4">
          <button class="close-modal px-6 py-2 bg-gray-800 text-white rounded-full font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all">
            OK
          </button>
        </div>
      </div>
    </div>
  `;

  // Append modal to the body
  const modalElement = document.createElement("div");
  modalElement.innerHTML = modalHtml;
  document.body.appendChild(modalElement);

  // Select the "OK" button and modal container
  const closeModalBtn = modalElement.querySelector(".close-modal");

  // Function to close the modal
  const closeModal = () => {
    modalElement.remove(); // Remove the modal
    if (callback && typeof callback === "function") {
      callback(); // Execute the callback if provided
    }
  };

  // Add click event listener to the "OK" button
  closeModalBtn.addEventListener("click", closeModal);

  // Add an event listener to ensure clicking outside the modal doesn't close it
  modalElement.addEventListener("click", (event) => {
    if (event.target === modalElement) {
      closeModal();
    }
  });
}
