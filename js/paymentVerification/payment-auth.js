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

document.addEventListener("DOMContentLoaded", async () => {
  const paymentIntentID = localStorage.getItem("paymentIntentID");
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

  // Function to convert date string to timestamp
  function convertToTimestamp(dateStr) {
    return new Date(dateStr).getTime();
  }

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
    let appCheckTokenResponse;

    try {
      appCheckTokenResponse = await getToken(
        appCheck,
        /* forceRefresh= */ false
      );
    } catch (err) {
      // Handle any errors if the token was not retrieved.
      console.log(err);
      return;
    }

    onAuthStateChanged(auth, (user) => {
      fetch(`/getPaymentIntent/${paymentIntentID}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
          "X-Firebase-AppCheck": appCheckTokenResponse.token,
        },
      })
        .then((response) => response.json())
        .then((response) => {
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

          const formattedDate = new Intl.DateTimeFormat(
            "en-US",
            options
          ).format(dateObject);

          const orderData = {
            paymentID: response.paymentID,
            billingName: response.billingName,
            billingEmail: response.billingEmail,
            phoneNumber: phoneNumber,
            paymentMethod: response.paymentMethod,
            orderAmount: response.orderAmount,
            paymentStatus: response.paymentStatus,
            paidAtDate: response.paidAtDate,
            cartItems: cartItemsConverted,
            orderStatus: `Not yet ready for ${orderType}`,
            assignedDriver: "none",
            coordinates: storedCoordinates,
            pinAddress: pinAddress,
            landmark: landmark,
            fullAddress: fullAddress,
            branch: branch,
            wantedTime: wantedTime,
            wantedDate: wantedDate,
            orderType: orderType,
            referenceNumber: referenceNumber,
            customerID: user.uid,
            createdAt: serverTimestamp(),
            wantedDateTimestamp: fireStoreTimestamp,
            wantedDateString: formattedDate,
          };
          if (user) {
            saveOrderDataToFirebase(orderData, "paidOrders");
            updateDOM(orderData);
            localStorage.clear();
          }
        })
        .catch((error) => {
          console.log(error);
        });
    });
  }

  const codTransaction = localStorage.getItem("codTransaction");
  if (codTransaction) {
    processCODTransaction();
  }
});
