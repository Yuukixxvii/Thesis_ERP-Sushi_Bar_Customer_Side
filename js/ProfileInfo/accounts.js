import {
  doc,
  getDoc,
  collection,
  getDocs,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db } from "../firebaseconfig.js"; // Adjust the path as needed

const auth = getAuth();

async function fetchCustomerData(user) {
  const customerDocRef = doc(db, "customers", user.uid);
  const customerDoc = await getDoc(customerDocRef);

  if (customerDoc.exists()) {
    const data = customerDoc.data();
    document.getElementById("user-name").textContent = `${data.displayName}`;
    document.getElementById("user-email").textContent = censorEmail(data.email);
    document.getElementById("user-phone").textContent = censorPhoneNumber(
      data.phoneNumber || "Not yet assigned"
    );

    // Render the list of addresses
    const addressContainer = document.getElementById("listOfAddressContainer");
    const selectComponent = document.getElementById("listOfAddress");

    // Clear any existing address content (optional)
    addressContainer.innerHTML = ""; // clear previous addresses
    selectComponent.innerHTML = ""; // clear previous select options

    if (Array.isArray(data.listOfAddress)) {
      data.listOfAddress.forEach((address, index) => {
        // Create address display in listOfAddressContainer
        const addressElement = document.createElement("div");
        addressElement.classList.add(
          "address-item",
          "mb-2",
          "p-2",
          "text-black",
          "border",
          "border-gray-300",
          "rounded"
        );

        addressElement.innerHTML = `
          <p><strong>Street Address:</strong> ${address.streetAddress}</p>
          <p><strong>Barangay:</strong> ${address.barangay}</p>
          <p><strong>City:</strong> ${address.city}</p>
          <p><strong>Province:</strong> ${address.region}</p>
          <p><strong>Pin Address:</strong> ${address.pinAddress}</p>
        `;

        addressContainer.appendChild(addressElement);

        // Create and append option tag for select element
        const optionElement = document.createElement("option");
        optionElement.value = address.pinAddress; // Value to be submitted

        optionElement.textContent =
          address.pinAddress.length > 50
            ? address.pinAddress.slice(0, 50) + "..."
            : address.pinAddress;

        optionElement.title = address.pinAddress;
        selectComponent.appendChild(optionElement);
      });
    } else {
      console.log("No addresses found in listOfAddress");
    }
  } else {
    console.log("No such document!");
  }
}

async function updatePasswordHandler(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (user) {
    try {
      if (user.emailVerified !== true) {
        showModal(`Please verify your email first!`);
        return;
      }

      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      // Log out the user
      await signOut(auth);

      showModal(
        "Password updated successfully! Please login again.",
        "success"
      );
    } catch (error) {
      console.error("Error updating password:", error);
      showModal("Error updating password: " + error.message, "error");
    }
  }
}

function censorEmail(email) {
  const emailParts = email.split("@");
  const username = emailParts[0];
  const domain = emailParts[1];
  const censoredUsername =
    username.length > 2
      ? username[0] + "***" + username[username.length - 1]
      : "***";
  return `${censoredUsername}@${domain}`;
}

function censorPhoneNumber(phoneNumber) {
  const visibleDigits = 3;
  const visibleStart = phoneNumber.slice(0, visibleDigits);
  const hiddenMiddle = phoneNumber.slice(visibleDigits, -2).replace(/\d/g, "*");
  const visibleEnd = phoneNumber.slice(-2);
  return `${visibleStart}${hiddenMiddle}${visibleEnd}`;
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    fetchCustomerData(user);
  } else {
    console.log(user);
    console.log("User is not logged in");
  }
});

document.getElementById("save-password").addEventListener("click", async () => {
  const currentPassword = document.getElementById("current-password").value;
  const newPassword = document.getElementById("new-password").value;

  if (currentPassword && newPassword) {
    await updatePasswordHandler(currentPassword, newPassword);
  } else {
    showModal("Please enter both current and new password.", "info");
  }
});

document.getElementById("logout-button").addEventListener("click", async () => {
  try {
    await signOut(auth);
    showModal("Logged out successfully!", "success", () => {
      window.location.href = "login.html"; // Redirect to login page
    });
  } catch (error) {
    console.error("Error logging out:", error);
    showModal("Error logging out: " + error.message, "error");
  }
});

// Modal function to replace alerts
function showModal(message, type, callback = null) {
  // Modal HTML
  const modalHtml = `
    <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div class="bg-gradient-to-r from-yellow-700 via-yellow-600 to-yellow-500 rounded-3xl p-8 shadow-2xl max-w-sm w-full text-center">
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
