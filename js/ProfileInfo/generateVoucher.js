import {
  collection,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  query,
  where,
  increment,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db } from "../firebaseconfig.js"; // Adjust the path as needed

document.addEventListener("DOMContentLoaded", async function () {
  const voucherGrid = document.getElementById("voucherGrid");
  const auth = getAuth();
  let userId = "";

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      userId = user.uid;
      await fetchVouchers(userId);
    }
  });

  async function getUserOrdersCount(userId) {
    try {
      const ordersRef = collection(db, `completeOrders`);
      const q = query(ordersRef, where("customerID", "==", userId));
      const ordersSnapshot = await getDocs(q);
      return ordersSnapshot.size; // Returns the number of received orders
    } catch (error) {
      console.error("Error fetching orders: ", error);
      return 0;
    }
  }

  async function fetchVouchers(userId) {
    try {
      const querySnapshot = await getDocs(collection(db, "vouchers"));
      const ordersCount = await getUserOrdersCount(userId);
      const currentDate = new Date(); // Get the current date and time

      querySnapshot.forEach(async (voucherDoc) => {
        const voucher = voucherDoc.data();
        const voucherId = voucherDoc.id;
        const isVoucherUsed = await checkIfVoucherUsed(voucherId, userId);
        const isVoucherActivated = await checkIfVoucherValidForUse(
          voucherId,
          userId
        );

        // Convert Firestore timestamp to JavaScript Date object
        const expirationDate = voucher.expirationDate.toDate();

        // Check if the voucher is expired
        if (
          voucher.status === "approved" &&
          ordersCount >= voucher.minNumOfOrders &&
          expirationDate > currentDate // Only add if the expiration date is in the future
        ) {
          addVoucherToGrid(
            voucher,
            voucherId,
            userId,
            isVoucherUsed,
            isVoucherActivated
          );
        }
      });
    } catch (error) {
      console.error("Error fetching vouchers: ", error);
    }
  }

  async function checkIfVoucherUsed(voucherId, userId) {
    const voucherDocRef = doc(db, "vouchers", voucherId);
    const voucherDoc = await getDoc(voucherDocRef);

    if (voucherDoc.exists()) {
      const voucherData = voucherDoc.data();
      return voucherData.usedBy && voucherData.usedBy.includes(userId);
    }
    return false;
  }

  async function checkIfVoucherValidForUse(voucherId, userId) {
    const voucherDocRef = doc(db, "vouchers", voucherId);
    const voucherDoc = await getDoc(voucherDocRef);

    if (voucherDoc.exists()) {
      const voucherData = voucherDoc.data();

      // Return false if the usage limit is already 0 or less
      if (voucherData.usageLimit <= 0) {
        return false;
      }

      // Return false if the voucher has already been activated by the user
      if (voucherData.activatedBy && voucherData.activatedBy.includes(userId)) {
        return false;
      }

      // If usage limit is valid and the voucher is not yet activated by the user, return true
      return true;
    } else {
      return false;
    }
  }

  function toggleNoVouchersMessage() {
    const noVouchersMessageId = "no-vouchers-message";
    let messageElement = document.getElementById(noVouchersMessageId);

    if (!voucherGrid.children.length) {
      // If no vouchers, show the message
      if (!messageElement) {
        messageElement = document.createElement("div");
        messageElement.id = noVouchersMessageId;
        messageElement.className = "text-center text-gray-500 my-4";
        messageElement.textContent = "No vouchers available";
        voucherGrid.appendChild(messageElement);
      }
    } else if (messageElement) {
      // Remove the message if vouchers exist
      messageElement.remove();
    }
  }

  function addVoucherToGrid(voucher, voucherId, userId, isUsed, isActivated) {
    const voucherCard = document.createElement("div");
    voucherCard.className =
      "bg-white p-6 rounded-lg shadow-lg transform transition-transform hover:scale-105 hover:shadow-xl";
    const amountDisplay =
      voucher.voucherCategory === "Percentage"
        ? `${voucher.amount}%`
        : `₱${voucher.amount}`;

    // Adjust the conditions to ensure the button state matches
    const isDisabled = isUsed || !isActivated;

    voucherCard.innerHTML = `
    <h2 class="text-lg font-bold mb-2">${voucher.voucherName}</h2>
    <p class="text-gray-700 mb-2">Type: ${voucher.voucherType}</p>
    <p class="text-gray-700 mb-2">Amount: ${amountDisplay}</p>
    <p class="text-gray-700 mb-2">Expiry Date: ${
      voucher.expirationDateString
    }</p>
    <button id="voucher-${voucherId}" class="mt-4 ${
      isDisabled
        ? "bg-gray-500 cursor-not-allowed"
        : "bg-blue-500 hover:bg-blue-600"
    } text-white py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50" ${
      isDisabled ? "disabled" : ""
    } onclick="useVoucher('${voucherId}', '${userId}')">Use It Now</button>
  `;

    voucherGrid.appendChild(voucherCard);

    // Toggle "No vouchers available" message
    toggleNoVouchersMessage();

    // Remove the voucher card if it is used
    // if (isUsed) {
    //   voucherCard.remove();
    // }
  }

  async function useVoucher(voucherId, userId) {
    try {
      const voucherDocRef = doc(db, "vouchers", voucherId);
      const voucherDoc = await getDoc(voucherDocRef);

      if (voucherDoc.exists()) {
        const voucherData = voucherDoc.data();

        // Return false if the usage limit is already 0 or less
        if (voucherData.usageLimit <= 0) {
          return showModal("Usage limit already exceeded. Can't be used!");
        }

        // Return false if the voucher has already been activated by the user
        if (
          voucherData.activatedBy &&
          voucherData.activatedBy.includes(userId)
        ) {
          return showModal("Voucher already activated by user. Can't be used!");
        }

        const usedBy = voucherData.usedBy || [];
        const activatedBy = voucherData.activatedBy || [];

        if (!usedBy.includes(userId) && !activatedBy.includes(userId)) {
          activatedBy.push(userId);
          await updateDoc(voucherDocRef, {
            activatedBy: activatedBy,
            usageLimit: increment(-1),
          });

          document
            .getElementById(`voucher-${voucherId}`)
            .classList.add("bg-gray-500", "cursor-not-allowed");
          document
            .getElementById(`voucher-${voucherId}`)
            .classList.remove("bg-blue-500", "hover:bg-blue-600");
          document.getElementById(`voucher-${voucherId}`).disabled = true;

          showModal("Voucher activated!");

          // Remove voucher from grid
          document
            .getElementById(`voucher-${voucherId}`)
            .parentElement.remove();
        } else {
          showModal("You have already activated this voucher.");
        }
      } else {
        showModal("Voucher not found.");
      }
    } catch (error) {
      console.error("Error using voucher: ", error);
      showModal("Failed to activate the voucher. Please try again.");
    }
  }

  window.useVoucher = useVoucher;

  // Function to dynamically create and display the modal
  function showModal(message) {
    // Check if a modal already exists, if so, remove it
    const existingModal = document.getElementById("dynamic-modal-container");
    if (existingModal) {
      existingModal.remove();
    }

    // Create modal container
    const modalContainer = document.createElement("div");
    modalContainer.id = "dynamic-modal-container";
    modalContainer.className =
      "fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50";

    // Create modal content
    const modalContent = document.createElement("div");
    modalContent.className = "bg-white rounded-lg shadow-lg p-6 w-80";

    // Create message element
    const messageParagraph = document.createElement("p");
    messageParagraph.className = "text-center mb-4 text-gray-800";
    messageParagraph.textContent = message;

    // Create a container for centering the button
    const buttonContainer = document.createElement("div");
    buttonContainer.className = "flex justify-center mt-4"; // Flexbox for centering

    // Create button
    const closeButton = document.createElement("button");
    closeButton.className =
      "bg-yellow-500 text-white text-center px-4 py-2 rounded hover:bg-gray-600";
    closeButton.textContent = "OK";

    // Close modal on button click
    closeButton.addEventListener("click", () => {
      document.body.removeChild(modalContainer);
    });

    // Assemble modal
    buttonContainer.appendChild(closeButton); // Add button to the button container
    modalContent.appendChild(messageParagraph);
    modalContent.appendChild(buttonContainer); // Add button container to the modal content
    modalContainer.appendChild(modalContent);

    // Add modal to the document
    document.body.appendChild(modalContainer);
  }
});
