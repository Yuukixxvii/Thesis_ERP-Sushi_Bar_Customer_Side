import { collection, query, onSnapshot, where, addDoc, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from "../firebaseconfig.js";

document.addEventListener('DOMContentLoaded', () => {
    const paymentIntentID = localStorage.getItem("paymentIntentID");
    const cartItemsJSON = localStorage.getItem("cartItems");
    const fullAddress = localStorage.getItem('fullAddress');
    const branch = localStorage.getItem('branch');
    const wantedTime = localStorage.getItem('wantedTime');
    const wantedDate = localStorage.getItem('wantedDate');
    const orderType = localStorage.getItem('orderType');
    const referenceNumber = localStorage.getItem('referenceNumber');
    const cartItemsConverted = JSON.parse(cartItemsJSON);

    const name = localStorage.getItem("name");
    const billingEmail = localStorage.getItem("billingEmail");
    const paymentMethod = localStorage.getItem("paymentMethod");
    const orderAmount = localStorage.getItem("cartTotal");
    const paymentStatus = localStorage.getItem("paymentStatus");
    const paidAtDate = localStorage.getItem("paidAtDate");

    // TODO: FIX THIS, THE VALUES SHOULD NOT BE GONE EVEN WHEN PAGE IS REFRESHED. CHANGE THE LOGIC

    function updateDOM(orderData) {
        document.getElementById("transacDate").innerText = `${orderData.paidAtDate}`;
        document.getElementById("paymentMethod").innerText = `${orderData.paymentMethod}`;
        document.getElementById("orderAmount").innerText = `${orderData.orderAmount}`;
        document.getElementById("paymentStatus").innerText = `${orderData.paymentStatus}`;
        document.querySelectorAll('.refNum').forEach(element => {
            element.innerText = `${orderData.referenceNumber}`;
        });
        document.getElementById("orderMethod").innerText = `${orderData.orderType}`;
    }

    function saveOrderDataToFirebase(orderData, userID) {
        const userDocRef = doc(db, `customers/${userID}`);
        const ordersCollectionRef = collection(userDocRef, 'orders');

        setDoc(userDocRef, {}, { merge: true })
            .then(() => addDoc(ordersCollectionRef, orderData))
            .then(() => {
                // Deduct the ingredients here
                return fetch('/deductIngredients', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ cartItems: cartItemsConverted })
                });
            })
            .then(response => response.json())
            .then(data => {
                console.log(data.message);
            })
            .catch(error => {
                console.error('Error deducting ingredients:', error);
            });
    }

    function processCODTransaction() {
        const orderStatus = `Not yet ready for ${orderType}`;
        const assignedDriver = 'none';

        const orderData = {
            billingName: name,
            billingEmail: billingEmail,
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
            referenceNumber: referenceNumber
        };

        onAuthStateChanged(auth, (user) => {
            if (user) {
                const userID = user.uid;
                saveOrderDataToFirebase(orderData, userID);
                updateDOM(orderData);
                localStorage.clear();
            }
        });
    }

    if (paymentIntentID) {
        fetch(`/getPaymentIntent/${paymentIntentID}`)
            .then(response => response.json())
            .then((response) => {
                const orderData = {
                    paymentID: response.paymentID,
                    billingName: response.billingName,
                    billingEmail: response.billingEmail,
                    paymentMethod: response.paymentMethod,
                    orderAmount: response.orderAmount,
                    paymentStatus: response.paymentStatus,
                    paidAtDate: response.paidAtDate,
                    cartItems: cartItemsConverted,
                    orderStatus: `Not yet ready for ${orderType}`,
                    assignedDriver: 'none',
                    fullAddress: fullAddress,
                    branch: branch,
                    wantedTime: wantedTime,
                    wantedDate: wantedDate,
                    orderType: orderType,
                    referenceNumber: referenceNumber
                };

                onAuthStateChanged(auth, (user) => {
                    if (user) {
                        const userID = user.uid;
                        saveOrderDataToFirebase(orderData, userID);
                        updateDOM(orderData);
                        localStorage.clear();
                    }
                });
            })
            .catch((error) => {
                console.log(error);
            });
    }

    const codTransaction = localStorage.getItem("codTransaction");
    if (codTransaction) {
        processCODTransaction();
    }
});
