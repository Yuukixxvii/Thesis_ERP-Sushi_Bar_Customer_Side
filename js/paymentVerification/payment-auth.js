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

  console.log("hello");

  if (!user) {
    return showModal(`Not logged in!`, "error");
  }

  const paymentIntentID = customerCartData.paymentIntentID;

  const cartItemsJSON = localStorage.getItem("cartItems");
  const fullAddress = localStorage.getItem("fullAddress");
  const branch = localStorage.getItem("branch");
  const wantedTime = localStorage.getItem("wantedTime");
  const wantedDate = localStorage.getItem("wantedDate");
  const orderType = localStorage.getItem("orderType");
  const referenceNumber = localStorage.getItem("referenceNumber");
  const cartItemsConverted = JSON.parse(cartItemsJSON);
  const phoneNumber = localStorage.getItem("phoneNumber");

  const name = localStorage.getItem("name");
  const billingEmail = localStorage.getItem("billingEmail");
  const paymentMethod = localStorage.getItem("paymentMethod");
  const orderAmount = parseFloat(localStorage.getItem("cartTotal")); // Ensure orderAmount is a number
  const paymentStatus = localStorage.getItem("paymentStatus");
  const paidAtDate = localStorage.getItem("paidAtDate");
  const landmark = localStorage.getItem("landmark");

  // delivery locations
  const storedCoordinates = JSON.parse(localStorage.getItem("coordinates"));
  const pinAddress = localStorage.getItem("pinAddress");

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

  // Function to save order data to Firebase and update branch sales
  async function saveOrderDataToFirebase(orderData, collectionName) {
    // const userDocRef = doc(db, `customers/${userID}`);
    const ordersCollectionRef = collection(db, collectionName);

    try {
      // await setDoc(userDocRef, {}, { merge: true });
      await addDoc(ordersCollectionRef, orderData);
    } catch (error) {
      console.error("Error processing order:", error);
    }
  }

  // Function to process COD transactions
  function processCODTransaction() {
    onAuthStateChanged(auth, (user) => {
      const orderStatus = `Not yet ready for ${orderType}`;
      const assignedDriver = "none";
      // Convert date and time strings into a single JavaScript Date object
      const fullDate = new Date(`${wantedDate} ${wantedTime}`);
      const fireStoreTimestamp = Timestamp.fromDate(fullDate);

      // Convert Firestore Timestamp to JavaScript Date object
      const dateObject = fireStoreTimestamp.toDate();
      // THis is for wantedDateString
      const options = {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true, // This will make it 12-hour format with AM/PM
      };

      const formattedDate = new Intl.DateTimeFormat("en-US", options).format(
        dateObject
      );

      const orderData = {
        billingName: name,
        billingEmail: billingEmail,
        phoneNumber: phoneNumber,
        paymentMethod: paymentMethod,
        orderAmount: orderAmount,
        paymentStatus: paymentStatus,
        paidAtDate: paidAtDate,
        cartItems: cartItemsConverted,
        orderStatus: orderStatus,
        assignedDriver: assignedDriver,
        coordinates: storedCoordinates,
        pinAddress: pinAddress,
        landmark: landmark,
        fullAddress: fullAddress,
        branch: branch,
        wantedTime: wantedTime,
        wantedDate: wantedDate,
        orderType: orderType,
        customerID: user.uid,
        referenceNumber: referenceNumber,
        createdAt: serverTimestamp(),
        wantedDateTimestamp: fireStoreTimestamp,
        wantedDateString: formattedDate,
      };

      if (user) {
        saveOrderDataToFirebase(orderData, "codOrders");
        updateDOM(orderData);
        localStorage.clear();
      }
    });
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

  if (paymentIntentID) {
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
  }

  const codTransaction = localStorage.getItem("codTransaction");
  if (codTransaction) {
    processCODTransaction();
  }
});
