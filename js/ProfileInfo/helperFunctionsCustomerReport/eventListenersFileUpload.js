let selectedFile = null;

const setSelectedFile = (file) => {
  selectedFile = file;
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
        alert("Please select a valid image file.");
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
