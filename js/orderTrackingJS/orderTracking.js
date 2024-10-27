import {
  collection,
  query,
  where,
  getDocs,
  doc,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from "../firebaseconfig.js";
import { orderStatusHTMLColors } from "./orderStatusHTMLColors.js";

async function trackOrder() {
  const orderNumberSelect = document.getElementById("reference-number");
  const orderNumber = orderNumberSelect.value;

  const modalContainer = document.getElementById("modalContainer");

  if (!orderNumber) {
    alert("Please select a valid reference number");
    modalContainer.classList.add("hidden");
    return;
  }

  modalContainer.classList.remove("hidden");

  document.getElementById("order-status").innerHTML = `
        <div class="text-center w-full">
            <svg class="animate-spin h-8 w-8 text-yellow-300 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-100" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <p class="neon-text">Tracking your order...</p>
        </div>
    `;

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userID = user.uid;

      // Helper function to search for an order in a specified collection
      async function searchOrderInCollection(collectionName) {
        const collectionRef = collection(db, collectionName);
        const q = query(
          collectionRef,
          where("customerID", "==", userID),
          where("referenceNumber", "==", orderNumber)
        );

        return await getDocs(q);
      }

      // Try to find the order in both 'paidOrders' and 'codOrders'
      let querySnapshot = await searchOrderInCollection("paidOrders");
      if (querySnapshot.empty) {
        querySnapshot = await searchOrderInCollection("codOrders");
      }

      if (querySnapshot.empty) {
        modalContainer.classList.add("hidden");
        setTimeout(() => {
          alert("No order found with the given reference number");
        }, 300);
        return;
      }

      // Process the order if found
      querySnapshot.forEach((doc) => {
        const orderData = doc.data();
        const orderId = doc.id;

        let statusHtml = "";

        let defaultColor = "bg-gray-300";
        let checkColor = "bg-green-500";
        let progressColor = "bg-yellow-500";

        if (
          orderData.assignedDriver === "none" &&
          orderData.orderType !== "Pickup"
        ) {
          statusHtml = orderStatusHTMLColors(
            checkColor,
            defaultColor,
            defaultColor,
            defaultColor,
            defaultColor,
            false
          );
        } else if (typeof orderData.assignedDriver === "object") {
          console.log("helloSSSS");
          console.log(orderData.orderStatus, orderData.orderType);
          if (
            orderData.orderStatus.trim() === "Out for Delivery" &&
            orderData.orderType.trim() === "Delivery"
          ) {
            statusHtml = orderStatusHTMLColors(
              checkColor,
              checkColor,
              checkColor,
              progressColor,
              defaultColor,
              false
            );
          } else if (
            (orderData.orderStatus === "Delivered" ||
              orderData.orderStatus === "Complete" ||
              orderData.orderStatus === "Received") &&
            orderData.orderType === "Delivery"
          ) {
            statusHtml = orderStatusHTMLColors(
              checkColor,
              checkColor,
              checkColor,
              checkColor,
              checkColor,
              false
            );
          } else {
            statusHtml = orderStatusHTMLColors(
              checkColor,
              progressColor,
              defaultColor,
              defaultColor,
              defaultColor,
              false
            );
          }
        }

        if (orderData.orderStatus === `Ready for ${orderData.orderType}`) {
          if (orderData.orderType === "Pickup") {
            statusHtml = orderStatusHTMLColors(
              checkColor,
              checkColor,
              checkColor,
              progressColor,
              "",
              true
            );
          } else {
            statusHtml = orderStatusHTMLColors(
              checkColor,
              checkColor,
              checkColor,
              defaultColor,
              defaultColor,
              false
            );
          }
        } else if (
          orderData.orderStatus === "Not yet ready for Pickup" &&
          orderData.orderType === "Pickup"
        ) {
          statusHtml = orderStatusHTMLColors(
            checkColor,
            defaultColor,
            defaultColor,
            defaultColor,
            "",
            true
          );
        }
        document.getElementById("order-status").innerHTML = statusHtml;
        if (orderData.orderType === "Delivery") {
          document.getElementById("modalContainer").innerHTML = `
                            <button class="btn w-full" onclick="my_modal_5.showModal()">View Assigned Driver</button>
                            <dialog id="my_modal_5" class="modal">
                                <div class="modal-box">
                                    <h3 class="text-lg font-bold">  ${
                                      typeof orderData.assignedDriver ===
                                      "object"
                                        ? orderData.assignedDriver.driverName
                                        : orderData.assignedDriver
                                    }</h3>
                                     <p class="py-4">
                                        ${
                                          typeof orderData.assignedDriver ===
                                          "object"
                                            ? orderData.assignedDriver
                                                .contactNumber
                                            : "Press ESC key or click the button below to close"
                                        }
                                    </p>
                                    <p>  ${
                                      orderData.orderType === "Delivery" &&
                                      orderData.orderStatus ===
                                        "Out For Delivery"
                                        ? `
                                      <p class="py-4"> The driver will deliver the product within the day. Please keep your lines open. </p>
                                    `
                                        : ""
                                    }</p>
                                    <div class="modal-action">
                                    <form method="dialog">
                                        <!-- if there is a button in form, it will close the modal -->
                                        <button class="btn">Close</button>
                                    </form>
                                    </div>
                                </div>
                                </dialog>

                          
                        `;
        } else {
          document.getElementById("modalContainer").innerHTML = `
                        
                        `;
        }
      });
    } else {
      alert("User not logged in");
    }
  });
}

function toggleDrawer() {
  var drawer = document.getElementById("mega-menu-full-image");
  drawer.classList.toggle("hidden");
  drawer.classList.toggle("block");
}

window.addEventListener("scroll", function () {
  var scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
  var viewportHeight = window.innerHeight;
  var threshold = viewportHeight / 150;
  if (scrollPosition > threshold) {
    document.getElementById("footer").style.display = "block";
  } else {
    document.getElementById("footer").style.display = "none";
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const trackOrderBtn = document.getElementById("trackOrderBtn");
  trackOrderBtn.addEventListener("click", () => {
    trackOrder();
  });

  // Function to populate dropdown with orders from the specified collection
  async function populateOrders(
    referenceNumberSelect,
    collectionName,
    customerID
  ) {
    const ordersCollectionRef = collection(db, collectionName);
    const q = query(
      ordersCollectionRef,
      where("customerID", "==", customerID),
      orderBy("createdAt", "desc")
    );
    const ordersSnapshot = await getDocs(q);

    ordersSnapshot.forEach((doc) => {
      const orderData = doc.data();
      if (orderData.orderStatus !== "received") {
        const option = document.createElement("option");
        option.value = orderData.referenceNumber;
        option.textContent = orderData.referenceNumber;
        referenceNumberSelect.appendChild(option);
      }
    });
  }

  // Populate dropdown with user's order reference numbers from both paidOrders and codOrders collections
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const customerID = user.uid;
      const referenceNumberSelect = document.getElementById("reference-number");
      referenceNumberSelect.innerHTML =
        '<option value="">Select your order reference number</option>'; // Default option

      // Populate orders from both collections
      await populateOrders(referenceNumberSelect, "paidOrders", customerID);
      await populateOrders(referenceNumberSelect, "codOrders", customerID);
    } else {
      console.log("User not logged in");
    }
  });
});
