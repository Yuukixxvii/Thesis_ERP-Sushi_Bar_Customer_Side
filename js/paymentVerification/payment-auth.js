import { collection, query, onSnapshot, where, addDoc, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {  db, auth } from "../firebaseconfig.js";


function isOrderPaid() {
    const paymentIntentID = localStorage.getItem("paymentIntentID");
    const cartItemsJSON = localStorage.getItem("cartItems");
    const fullAddress = localStorage.getItem('fullAddress');
    const branch = localStorage.getItem('branch');
    const wantedTime = localStorage.getItem('wantedTime');
    const wantedDate = localStorage.getItem('wantedDate');
    const orderType = localStorage.getItem('orderType');
    const referenceNumber = localStorage.getItem('referenceNumber');

    // Convert to an object
    const cartItemsConverted = JSON.parse(cartItemsJSON);

    if (paymentIntentID) {
        fetch(`/getPaymentIntent/${paymentIntentID}`)
            .then(response => response.json())
            .then((response) => {

                console.log(response);
                const orderData = {
                    paymentID: response.paymentID,
                    billingName: response.billingName,
                    billingEmail: response.billingEmail,
                    paymentMethod: response.paymentMethod,
                    orderAmount: response.orderAmount,
                    paymentStatus: response.paymentStatus,
                    paidAtDate: response.paidAtDate,
                    cartItems: cartItemsConverted,
                    // from local storage
                    fullAddress: fullAddress,
                    branch: branch,
                    wantedTime: wantedTime,
                    wantedDate: wantedDate,
                    orderType: orderType,
                    referenceNumber: referenceNumber
                }

                onAuthStateChanged(auth, async (user) => {
                    if (user) {
                        const userID = user.uid;
                        const userDocRef = doc(db, `customers/${userID}`);
                        const ordersCollectionRef = collection(userDocRef, 'orders');

                        // Ensure the user document exists
                        await setDoc(userDocRef, {}, { merge: true });

                        document.getElementById("transacDate").innerText = `${orderData.paidAtDate}`;
                        document.getElementById("paymentMethod").innerText = `${orderData.paymentMethod}`;
                        document.getElementById("orderAmount").innerText = `${orderData.orderAmount}`;
                        document.getElementById("paymentStatus").innerText = `${orderData.paidAtDate}`;
                        document.querySelectorAll('.refNum').forEach(element => {
                            element.innerText = `${orderData.referenceNumber}`;
                        });
                        document.getElementById("orderMethod").innerText = `${orderData.orderType}`;

                        await addDoc(ordersCollectionRef, orderData);
                        // deduct the ingredients here.
                        fetch('/deductIngredients', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ cartItems: cartItemsConverted })
                        })
                            .then(response => response.json())
                            .then(data => {
                                console.log(data.message);
                            })
                            .catch(error => {
                                console.error('Error deducting ingredients:', error);
                            });
                        // Clears the local storage
                        localStorage.clear();
                    }
                });

                // window.location.href = response.checkout_url;
            })
            .catch((error) => {
                console.log(error);
            });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    isOrderPaid();
});