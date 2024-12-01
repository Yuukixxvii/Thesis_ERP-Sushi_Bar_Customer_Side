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

// Function to upload file to Firebase Storage and get the download URL
const uploadFileAndGetURL = async (file) => {
  // Generate a unique file name using a timestamp and a random string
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
  isSending = false; // Add a flag to prevent duplicate submissions

  // Call event listeners here to activate logic
  eventListenersFileUpload();
  scrollToBottom();

  // Function to send message
  const sendMessage = async () => {
    if (isSending) return; // Prevent duplicate messages
    if (chatMessage.value.trim() === "" && !selectedFile) {
      return; // Don't send empty messages
    }

    // Set flag to true to indicate that a message is being sent
    isSending = true;

    // Disable input and button, show loading state
    chatMessage.disabled = true;
    sendMsgBtn.disabled = true;
    sendMsgBtn.innerHTML = "Sending...";

    let fileDownloadURL = null;

    // If there's a selected file, upload it to Firebase Storage and get the URL
    if (selectedFile) {
      try {
        fileDownloadURL = await uploadFileAndGetURL(selectedFile);
      } catch (error) {
        console.error("Error uploading file:", error);
        alert("Failed to upload file. Please try again.");
        isSending = false; // Reset flag if file upload fails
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
      isCurrentUser: false, // Needs to be false since it's the customer
      file: fileDownloadURL ? fileDownloadURL.downloadURL : null, // Use Firebase Storage download URL instead of local URL
      fileName: selectedFile ? selectedFile.name : null,
    };

    try {
      // Send data to server
      await fetchRequestComponent(newMessage, "PUT", "/sendNewMessage", user);

      // Clear the textarea and file input after sending
      chatMessage.value = "";
      if (selectedFile) {
        document.getElementById("file-upload-chat").value = "";
        document.getElementById("file-preview").src = "";
        document.getElementById("file-preview").classList.add("hidden");
        document.getElementById("remove-file-preview").classList.add("hidden");
        setSelectedFile(null); // Clear the selectedFile using the setter
      }

      // Scroll to the bottom after sending the message
      scrollToBottom();
    } catch (error) {
      console.error("Error sending message:", error);

      // Delete the image if it results in an error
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
      alert(error.message);
    } finally {
      // Re-enable input and button, restore button text
      chatMessage.disabled = false;
      sendMsgBtn.disabled = false;
      sendMsgBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
        </svg>
        Send
      `;
      isSending = false; // Reset the flag
      chatMessage.focus();
    }
  };

  // Function to handle the "Enter" key event
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevent the default action of a new line
      sendMessage(); // Call the same send function
    }
  };

  // Remove existing event listeners before adding new ones
  sendMsgBtn.removeEventListener("click", sendMessage);
  chatMessage.removeEventListener("keydown", handleKeyDown);

  // Add event listener to send button
  sendMsgBtn.addEventListener("click", sendMessage);

  // Add "Enter" key listener to the textarea
  chatMessage.addEventListener("keydown", handleKeyDown);
};

export { sendingNewMessage, scrollToBottom, isSending, setIsSending };
