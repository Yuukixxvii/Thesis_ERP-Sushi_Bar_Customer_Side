import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db, auth, storage } from "../../firebaseconfig.js";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import {
  eventListenersFileUpload,
  selectedFile,
  setSelectedFile,
} from "./eventListenersFileUpload.js";
import { getResizedImageUrl } from "../../getResizedImageUrl.js";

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
    id = "chatHistory-modal";
  });

  // Append modal elements
  modalContent.appendChild(modalMessage);
  modalContent.appendChild(closeButton);
  modalBackdrop.appendChild(modalContent);
  document.getElementById("chatHistory-modal").appendChild(modalBackdrop);
};

const uploadFileAndGetURL = async (file) => {
  const uniqueFileName = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 15)}`;

  const storageRef = ref(storage, `chatFiles/${uniqueFileName}`);
  await uploadBytes(storageRef, file); // Upload the file
  let downloadURL = await getDownloadURL(storageRef); // Get the download URL
  downloadURL = getResizedImageUrl(downloadURL);

  console.log("hello, ", downloadURL);

  const imageObject = {
    downloadURL: downloadURL,
    imageID: uniqueFileName,
  };
  return imageObject;
};

const sendingNewMessage = async (documentData, user) => {
  const sendMsgBtn = document.getElementById("sendNewChatMessage");
  const chatMessage = document.getElementById("chatMessage");
  isSending = false;

  eventListenersFileUpload();
  scrollToBottom();

  const sendMessage = async () => {
    if (isSending) return;
    if (chatMessage.value.trim() === "" && !selectedFile) {
      return;
    }

    isSending = true;

    chatMessage.disabled = true;
    sendMsgBtn.disabled = true;
    sendMsgBtn.innerHTML = "Sending...";

    let fileDownloadURL = null;

    if (selectedFile) {
      try {
        fileDownloadURL = await uploadFileAndGetURL(selectedFile);
      } catch (error) {
        console.error("Error uploading file:", error);
        showModal("Failed to upload file. Please try again.");
        isSending = false;
        chatMessage.disabled = false;
        sendMsgBtn.disabled = false;
        sendMsgBtn.innerHTML = "Send";
        return;
      }
    }

    const newMessage = {
      documentID: documentData.documentID,
      imageID: fileDownloadURL ? fileDownloadURL.imageID : null,
      sender:
        "https://firebasestorage.googleapis.com/v0/b/thesisproject-3b822.appspot.com/o/customer_1500x1125.webp?alt=media&token=e0ad1d3c-52a8-481f-813d-7359f1248a36",
      senderName: user.displayName,
      content: chatMessage.value,
      isCurrentUser: false,
      file: fileDownloadURL ? fileDownloadURL.downloadURL : null,
      fileName: selectedFile ? selectedFile.name : null,
    };

    try {
      await fetchRequestComponent(newMessage, "PUT", "/sendNewMessage", user);

      chatMessage.value = "";
      if (selectedFile) {
        document.getElementById("file-upload-chat").value = "";
        document.getElementById("file-preview").src = "";
        document.getElementById("file-preview").classList.add("hidden");
        document.getElementById("remove-file-preview").classList.add("hidden");
        setSelectedFile(null);
      }

      scrollToBottom();
    } catch (error) {
      console.error("Error sending message:", error);

      if (fileDownloadURL && fileDownloadURL.imageID) {
        const fileRef = ref(
          storage,
          "chatFiles/" + `${fileDownloadURL.imageID}_1500x1125`
        );
        try {
          await deleteObject(fileRef);
        } catch (deleteError) {
          console.error("Failed to delete uploaded file:", deleteError);
        }
      }

      setIsSending(false);
      showModal(error.message);
    } finally {
      chatMessage.disabled = false;
      sendMsgBtn.disabled = false;
      sendMsgBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
      </svg>
        Send
      `;
      isSending = false;
      chatMessage.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  sendMsgBtn.removeEventListener("click", sendMessage);
  chatMessage.removeEventListener("keydown", handleKeyDown);

  sendMsgBtn.addEventListener("click", sendMessage);
  chatMessage.addEventListener("keydown", handleKeyDown);
};

export { sendingNewMessage, scrollToBottom, isSending, setIsSending };
