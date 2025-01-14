import {
  eventListenersFileUpload,
  selectedFile,
  setSelectedFile,
} from "./eventListenersFileUpload.js";
import { sendMessage } from "./helpers/sendMessage.js";

const sendMsgBtn = document.getElementById("sendNewChatMessage");
const chatMessage = document.getElementById("chatMessage");

const scrollToBottom = () => {
  const chatHistoryContainer = document.getElementById("chatcontainerdiv");
  if (chatHistoryContainer) {
    chatHistoryContainer.scrollTop = chatHistoryContainer.scrollHeight;
  }
};

let isSending = false;

const setIsSending = (value) => {
  isSending = value;
};

const showModal = (message) => {
  // Create modal elements
  const modalBackdrop = document.createElement("div");
  modalBackdrop.id = "modal-backdrop";
  modalBackdrop.className =
    "fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center";

  const modalContent = document.createElement("div");
  modalContent.className =
    "bg-white z-50 p-6 rounded-lg shadow-lg w-80 text-center";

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
  document.getElementById("chatHistory-modal").appendChild(modalBackdrop);
};

let currentDocumentData = null; // Singleton to track the current document data
let isProcessing = false; // Prevent duplicate requests

const sendingNewMessage = async (documentData, user) => {
  currentDocumentData = documentData; // Update the current document data

  // Function to handle Enter key press
  const handleKeyDown = async (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (isProcessing) return; // Prevent duplicate requests
      isProcessing = true;

      try {
        await sendMessage(
          currentDocumentData, // Always use the latest document data
          user,
          selectedFile,
          isSending
        );
      } finally {
        isProcessing = false; // Reset processing flag
      }
    }
  };

  // Function to handle button click
  const handleClick = async () => {
    if (isProcessing) return; // Prevent duplicate requests
    isProcessing = true;

    try {
      await sendMessage(
        currentDocumentData, // Always use the latest document data
        user,
        selectedFile,
        isSending
      );
    } finally {
      isProcessing = false; // Reset processing flag
    }
  };

  // Ensure we clean up previous listeners
  chatMessage.removeEventListener("keydown", handleKeyDown);
  sendMsgBtn.removeEventListener("click", handleClick);

  // Attach updated listeners
  chatMessage.addEventListener("keydown", handleKeyDown);
  sendMsgBtn.addEventListener("click", handleClick);

  // Initialize other functionalities
  eventListenersFileUpload();
  scrollToBottom();
};

export {
  sendingNewMessage,
  scrollToBottom,
  isSending,
  setIsSending,
  showModal,
};
