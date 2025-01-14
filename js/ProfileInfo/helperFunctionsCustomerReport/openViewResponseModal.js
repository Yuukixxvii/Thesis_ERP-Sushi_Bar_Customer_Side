import { closeModal } from "../fetchCustomerReports.js";
import { sendingNewMessage, scrollToBottom } from "./sendingNewMessage.js";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../../firebaseconfig.js";

// Function to open the chat history modal
const activeListeners = new Map();

// Function to open the chat history modal
// TODO: this is where chat history page real time render happens
export async function openViewResponseModal(ticketID, submittedAt, user) {
  const chatHistoryContainer = document.getElementById("chatHistoryContainer");

  // Check if there's already an active listener for this ticketID
  if (activeListeners.has(ticketID)) {
    return; // Exit if listener is already active to prevent duplicates
  }

  // Query to get the report document(s) based on the ticketID
  const reportsQuery = query(
    collection(db, "reports"),
    where("ticketID", "==", ticketID)
  );

  // Function to fetch and return the document data object
  const getDocumentDataObject = () => {
    return new Promise((resolve, reject) => {
      onSnapshot(
        reportsQuery,
        (querySnapshot) => {
          querySnapshot.forEach((doc) => {
            // Assign document object
            const documentDataObject = {
              data: doc.data(),
              documentID: doc.id,
            };

            const chatHistory = doc.data().chatHistory || [];

            // Clear existing chat history
            chatHistoryContainer.innerHTML = "";
            const placeholderImageForNoProfile = `https://firebasestorage.googleapis.com/v0/b/thesisproject-3b822.appspot.com/o/Gryn_Wasabi_Logo(white)_1500x1125.webp?alt=media&token=9c332478-6024-43f2-849b-5ee4bd971257`;

            // Render each message as an <li> element
            chatHistory.forEach((message) => {
              const messageElement = `
              <li role="article" class="relative pl-6">
                <div class="flex flex-col flex-1 gap-2">
                  <a href="#" class="absolute z-10 inline-flex items-center justify-center w-6 h-6 text-white rounded-full -left-3 ring-2 ring-white">
                  <img src="${
                    message.sender === ""
                      ? placeholderImageForNoProfile
                      : message.sender
                  }" alt="senderProfile" width="48" height="48" class="max-w-full h-8 w-16 rounded-full object-cover" />
                  </a>
                  <h4 class="flex flex-col items-start text-base font-medium leading-6 lg:items-center md:flex-row text-slate-700">
                    <span class="flex-1">${
                      message.senderName
                    }<span class="text-sm font-normal text-slate-500"> sent a message</span></span>
                    <span class="text-sm font-bold text-blue-500 ">${
                      message.timestamp
                    }</span>
                  </h4>
                  <p class="text-md text-black break-words">${
                    message.content
                  }</p>
                   ${
                     message.file
                       ? message.fileName.toLowerCase().endsWith(".jpg") ||
                         message.fileName.toLowerCase().endsWith(".jpeg") ||
                         message.fileName.toLowerCase().endsWith(".png") ||
                         message.fileName.toLowerCase().endsWith(".webp") ||
                         message.fileName.toLowerCase().endsWith(".gif")
                         ? `<img src="${message.file}" alt="image" class="max-w-full w-40 h-40"/>`
                         : `<a href="${message.file}" target="_blank" class="text-blue-500 underline">Download File</a>`
                       : ""
                   }
                </div>
              </li>
            `;
              chatHistoryContainer.insertAdjacentHTML(
                "beforeend",
                messageElement
              );
            });

            // Resolve the promise with the document data
            resolve(documentDataObject);

            // Make sure the chat container scrolls to the bottom
            setTimeout(scrollToBottom, 100); // Added delay to ensure rendering is complete
          });
        },
        (error) => reject(error)
      );
    });
  };

  try {
    const documentDataObject = await getDocumentDataObject();

    // Pass the document object to the sendingNewMessage function
    await sendingNewMessage(documentDataObject, user);

    // Add the listener to activeListeners map
    activeListeners.set(ticketID, () => {
      console.log("Active listener for: ", ticketID);
    });

    document.getElementById(
      "modal-title1"
    ).innerText = `Ticket ID: ${ticketID}`;
    document.getElementById(
      "modal-report-submitted-at1"
    ).innerHTML = `<strong>Submitted at:</strong> ${submittedAt}`;

    const chatHistoryModal = document.getElementById("chatHistory-modal");
    chatHistoryModal.classList.remove("hidden");
    chatHistoryModal.classList.remove("opacity-0");
    chatHistoryModal.classList.add("animate-fadeIn");

    // Ensure the close button works for chat history modal
    const closeChatHistoryBtn = document.getElementById("chathistorymodal");
    if (closeChatHistoryBtn) {
      closeChatHistoryBtn.onclick = function () {
        closeModal(chatHistoryModal);
        // Clean up listener when modal is closed
        if (activeListeners.has(ticketID)) {
          activeListeners.delete(ticketID); // Remove from map
        }
      };
    }
  } catch (error) {
    console.error("Failed to fetch document data:", error);
  }
}

// Attach to the global window object
window.openViewResponseModal = openViewResponseModal;
