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
import { db, auth } from "../firebaseconfig.js";

document.addEventListener("DOMContentLoaded", () => {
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

      // Deduct the ingredients here
      const response = await fetch("/deductIngredients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cartItems: cartItemsConverted }),
      });

      const data = await response.json();
      console.log(data.message);

      // Update branch sales
      const branchDocRef = doc(db, "branches", branch);
      const branchDoc = await getDoc(branchDocRef);

      if (branchDoc.exists()) {
        const branchData = branchDoc.data();
        const currentTotalSales = branchData.totalSales || 0;
        const newTotalSales = currentTotalSales + orderAmount;

        await updateDoc(branchDocRef, { totalSales: newTotalSales });
      } else {
        await setDoc(branchDocRef, { totalSales: orderAmount });
      }

      // Update detailed sales data
      await updateSalesData(branch, orderAmount);
    } catch (error) {
      console.error("Error processing order:", error);
    }
  }

  // Function to update detailed sales data
  async function updateSalesData(branch, orderAmount) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // getMonth() returns 0-11
    const day = now.getDate();
    const week = getWeekOfYear(now);
    const quarter = Math.floor((month - 1) / 3) + 1;

    const salesCollectionRef = collection(db, `branches/${branch}/sales`);

    await updateSalesRecord(salesCollectionRef, `${year}`, orderAmount);
    await updateSalesRecord(
      salesCollectionRef,
      `${year}-Q${quarter}`,
      orderAmount
    );
    await updateSalesRecord(
      salesCollectionRef,
      `${year}-${month}`,
      orderAmount
    );
    await updateSalesRecord(
      salesCollectionRef,
      `${year}-W${week}`,
      orderAmount
    );
    await updateSalesRecord(
      salesCollectionRef,
      `${year}-${month}-${day}`,
      orderAmount
    );
  }

  // Function to get the week of the year
  function getWeekOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 1);
    const diff =
      date -
      start +
      (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return Math.floor(diff / oneWeek) + 1;
  }

  // Function to update a specific sales record
  async function updateSalesRecord(salesCollectionRef, period, amount) {
    const periodDocRef = doc(salesCollectionRef, period);
    const periodDoc = await getDoc(periodDocRef);

    if (periodDoc.exists()) {
      const periodData = periodDoc.data();
      const currentTotalSales = periodData.totalSales || 0;
      const newTotalSales = currentTotalSales + amount;

      await updateDoc(periodDocRef, { totalSales: newTotalSales });
    } else {
      await setDoc(periodDocRef, {
        totalSales: amount,
        timestamp: serverTimestamp(),
      });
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
    onAuthStateChanged(auth, (user) => {
      fetch(`/getPaymentIntent/${paymentIntentID}`)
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
        });
    }).catch((error) => {
      console.log(error);
    });
  }

  const codTransaction = localStorage.getItem("codTransaction");
  if (codTransaction) {
    processCODTransaction();
  }
});
