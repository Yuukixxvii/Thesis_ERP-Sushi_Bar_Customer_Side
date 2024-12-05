let selectedFile = null;

const setSelectedFile = (file) => {
  selectedFile = file;
};

const showModal = (message) => {
  // Create modal elements
  const modalBackdrop = document.createElement("div");
  modalBackdrop.id = "modal-backdrop";
  modalBackdrop.className =
    "fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center";

  const modalContent = document.createElement("div");
  modalContent.className =
    "bg-white p-6 rounded-lg shadow-lg w-80 text-center";

  const modalMessage = document.createElement("p");
  modalMessage.textContent = message;
  modalMessage.className = "text-gray-800 mb-4";

  const closeButton = document.createElement("button");
  closeButton.textContent = "OK";
  closeButton.className =
    "bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded";
  closeButton.addEventListener("click", () => {
    modalBackdrop.remove();
  });

  // Append modal elements
  modalContent.appendChild(modalMessage);
  modalContent.appendChild(closeButton);
  modalBackdrop.appendChild(modalContent);
  document.body.appendChild(modalBackdrop);
};

const eventListenersFileUpload = () => {
  const fileUploadChat = document.getElementById("file-upload-chat");
  const filePreview = document.getElementById("file-preview");
  const removeFilePreviewBtn = document.getElementById("remove-file-preview");

  fileUploadChat.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check if the file is an image
      if (file.type.startsWith("image/")) {
        const fileURL = URL.createObjectURL(file);
        filePreview.src = fileURL;
        filePreview.classList.remove("hidden"); // Show the preview
        removeFilePreviewBtn.classList.remove("hidden"); // Show the "Remove Image" button
        setSelectedFile(file); // Store the selected file
      } else {
        showModal("Please select a valid image file.");
        filePreview.src = "";
        filePreview.classList.add("hidden"); // Hide the preview if not an image
        removeFilePreviewBtn.classList.add("hidden"); // Hide the "Remove Image" button
        setSelectedFile(null); // Reset the selected file
      }
    }
  });

  // Handle clicking the "X" button to remove the preview
  removeFilePreviewBtn.addEventListener("click", () => {
    filePreview.src = ""; // Clear the image source
    filePreview.classList.add("hidden"); // Hide the preview
    removeFilePreviewBtn.classList.add("hidden"); // Hide the "Remove Image" button
    fileUploadChat.value = ""; // Reset the file input
    setSelectedFile(null); // Clear the selected file
  });
};

// Export the setter and getter for selectedFile
export { eventListenersFileUpload, selectedFile, setSelectedFile };
