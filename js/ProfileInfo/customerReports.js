import {
    collection,
    getDocs,
    query,
    where,
    addDoc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db, auth } from "../firebaseconfig.js";

// Function to populate the orders dropdown from the "completeOrders" collection
export async function fetchCompleteOrders(userID) {
    const ordersSelect = document.getElementById("ordersSelect");
    ordersSelect.innerHTML = '<option value="">Loading...</option>'; // Show loading

    try {
        const completeOrdersRef = collection(db, "completeOrders");

        const orders = []; // Array to store the fetched orders

        // Fetch complete orders for the current user
        const completeOrdersSnapshot = await getDocs(
            query(completeOrdersRef, where("customerID", "==", userID))
        );
        completeOrdersSnapshot.forEach((doc) => {
            const orderData = doc.data();
            orders.push({
                id: doc.id,
                referenceNumber: orderData.referenceNumber,
                billingName: orderData.billingName,
                orderStatus: orderData.orderStatus,
                completedAtString: orderData.completedAtString,
                orderAmount: orderData.orderAmount,
            });
        });

        // Populate the select element with fetched orders
        ordersSelect.innerHTML = '<option value="">Select the order</option>'; // Reset the options
        orders.forEach((order) => {
            const option = document.createElement("option");
            option.value = order.id; // Use the order ID as the value
            option.dataset.referenceNumber = order.referenceNumber; // Store reference number in dataset
            option.textContent = `Order #${order.referenceNumber} - ${order.billingName} (${order.orderStatus})`;
            ordersSelect.appendChild(option);
        });

        if (orders.length === 0) {
            ordersSelect.innerHTML = '<option value="">No completed orders found</option>';
        }
    } catch (error) {
        console.error("Error fetching orders:", error);
        ordersSelect.innerHTML = '<option value="">Failed to load orders</option>';
    }
}

// Function to submit the report
export async function submitReport(event) {
    event.preventDefault(); // Prevent the default form submission

    const selectedOrder = document.getElementById("ordersSelect");
    const reportDetails = {
        reportType: document.querySelector('input[name="name"]').value, // Assuming name is used for reportType
        reportDescription: document.querySelector('textarea[name="message"]').value,
        orderId: selectedOrder.value,
        submittedAt: new Date(),
        userId: auth.currentUser ? auth.currentUser.uid : null,
        referenceNumber: selectedOrder.selectedOptions[0]?.dataset.referenceNumber // Retrieve reference number
    };

    // Ensure the required fields are filled
    if (!reportDetails.reportType || !reportDetails.reportDescription || !reportDetails.orderId) {
        alert("Please fill out all the fields before submitting the report.");
        return;
    }

    try {
        // Add the report to the "reports" collection in Firestore
        await addDoc(collection(db, "reports"), reportDetails);

        // Show the success modal
        document.getElementById("successModal").classList.remove("hidden");

        // Clear the form fields after submission
        document.querySelector('input[name="name"]').value = "";
        document.querySelector('textarea[name="message"]').value = "";
        selectedOrder.value = "";
    } catch (error) {
        console.error("Error submitting report:", error);
        alert("Failed to submit the report. Please try again.");
    }
}

// Call the functions to initialize event listeners and populate orders when DOM is ready
window.addEventListener("DOMContentLoaded", () => {
    const user = auth.currentUser;
    if (user) {
        fetchCompleteOrders(user.uid);
    } else {
        auth.onAuthStateChanged((authUser) => {
            if (authUser) {
                fetchCompleteOrders(authUser.uid);
            }
        });
    }

    // Add an event listener to the submit button
    document.querySelector("form").addEventListener("submit", submitReport);

    // Close modal button event
    document.getElementById("closeModalButton").addEventListener("click", () => {
        document.getElementById("successModal").classList.add("hidden");
    });
});
