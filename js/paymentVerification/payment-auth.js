import {
  collection,
  query,
  onSnapshot,
  where,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth, appCheck } from "../firebaseconfig.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";
import { fetchRequestComponent } from "../fetchRequestComponent.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";
import { showModal } from "../showModal.js";
import { getCustomerCartData } from "../getCustomerCartData.js";

// TODO: process the correct payment here. Make it so that all the details comes from firestore cart
document.addEventListener("DOMContentLoaded", async () => {
  const user = await getCurrentUserInfo();

  // TODO: paid order almost complete, just need to add loading state when trying to submit form
  // TODO: just that theres a bit of bug when clicking the button, sometimes it goes through sometimes not.
  // TODO: cod orders need to fix by fixing the endpoint and some things like paid orders
  const customerCartData = await getCustomerCartData(user);

  if (!user) {
    return showModal(`Not logged in!`, "error");
  }

  const paymentIntentID = customerCartData.paymentIntentID;

  // Function to update the DOM with order data
  function updateDOM(orderData) {
    document.getElementById(
      "transacDate"
    ).innerText = `${orderData.paidAtDate}`;
    document.getElementById(
      "paymentMethod"
    ).innerText = `${orderData.paymentMethod}`;
    document.getElementById(
      "orderAmount"
    ).innerText = `${orderData.orderAmount}`;
    document.getElementById(
      "paymentStatus"
    ).innerText = `${orderData.paymentStatus}`;
    document.querySelectorAll(".refNum").forEach((element) => {
      element.innerText = `${orderData.referenceNumber}`;
    });
    document.getElementById("orderMethod").innerText = `${orderData.orderType}`;
  }

  // Fetch the latest order and update the DOM
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const userID = user.uid;
      const userDocRef = doc(db, `customers/${userID}`);
      const ordersCollectionRef = collection(userDocRef, "orders");
      const q = query(
        ordersCollectionRef,
        orderBy("createdAt", "desc"),
        limit(1)
      );

      getDocs(q)
        .then((querySnapshot) => {
          if (!querySnapshot.empty) {
            const latestOrderDoc = querySnapshot.docs[0];
            const latestOrderData = latestOrderDoc.data();
            updateDOM(latestOrderData);
          }
        })
        .catch((error) => {
          console.error("Error fetching latest order:", error);
        });
    }
  });

  if (paymentIntentID && paymentIntentID !== "") {
    try {
      const response = await fetchRequestComponent(
        null,
        "POST",
        `/getPaymentIntent/${paymentIntentID}`,
        user
      );

      showModal(response.message, "success");

      updateDOM(response.orderData);
    } catch (error) {
      // Handle any errors if the token was not retrieved.
      console.log(error);
      return showModal(`Error! ${error.message}`, "error");
    }
  } else {
    try {
      const response = await fetchRequestComponent(
        null,
        "POST",
        `/addCodOrder`,
        user
      );

      showModal(response.message, "success");

      updateDOM(response.orderData);
    } catch (error) {
      // Handle any errors if the token was not retrieved.
      console.log(error);
      return showModal(`Error! ${error.message}`, "error");
    }
  }
});
