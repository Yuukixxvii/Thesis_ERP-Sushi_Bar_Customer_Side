import { doc, getDoc, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db } from "../firebaseconfig.js"; // Adjust the path as needed

const auth = getAuth();

async function fetchCustomerData(user) {
    const customerDocRef = doc(db, "customers", user.uid);
    const customerDoc = await getDoc(customerDocRef);

    if (customerDoc.exists()) {
        const data = customerDoc.data();
        document.getElementById('user-name').textContent = `${data.firstName} ${data.lastName}`;
        document.getElementById('user-email').textContent = censorEmail(data.email);
        document.getElementById('user-phone').textContent = censorPhoneNumber(data.phoneNumber);
        document.getElementById('user-address').textContent = data.address;

        // Fetch and display orders
        fetchCustomerOrders(user.uid);
    } else {
        console.log("No such document!");
    }
}

async function fetchCustomerOrders(userId) {
    const ordersCollectionRef = collection(db, `customers/${userId}/orders`);
    const ordersSnapshot = await getDocs(ordersCollectionRef);

    let ordersHTML = '';
    ordersSnapshot.forEach((doc) => {
        const order = doc.data();
        ordersHTML += `
            <tr>
                <td>${order.referenceNumber}</td>
                <td>${order.orderType}</td>
                <td>${order.orderAmount}</td>
                <td>${order.paymentStatus}</td>
                <td>${order.paidAtDate}</td>
                <td>${order.orderStatus}</td>
                <td>${order.branch}</td>
                <td>${order.paymentMethod}</td>
                <td>${order.billingName}</td>
                <td>${order.billingEmail}</td>
                <td>${order.fullAddress}</td>
                <td>${order.wantedDate}</td>
                <td>${order.wantedTime}</td>
            </tr>
        `;
    });

    document.getElementById('orders-table-body').innerHTML = ordersHTML;
}

async function updatePasswordHandler(currentPassword, newPassword) {
    const user = auth.currentUser;
    if (user) {
        try {
            // Re-authenticate user
            const credential = EmailAuthProvider.credential(user.email, currentPassword);
            await reauthenticateWithCredential(user, credential);
            
            // Update password
            await updatePassword(user, newPassword);
            alert("Password updated successfully!");
        } catch (error) {
            console.error("Error updating password:", error);
            alert("Error updating password: " + error.message);
        }
    }
}

function censorEmail(email) {
    const emailParts = email.split("@");
    const username = emailParts[0];
    const domain = emailParts[1];
    const censoredUsername = username.length > 2 ? username[0] + "***" + username[username.length - 1] : "***";
    return `${censoredUsername}@${domain}`;
}

function censorPhoneNumber(phoneNumber) {
    const visibleDigits = 3;
    const visibleStart = phoneNumber.slice(0, visibleDigits);
    const hiddenMiddle = phoneNumber.slice(visibleDigits, -2).replace(/\d/g, '*');
    const visibleEnd = phoneNumber.slice(-2);
    return `${visibleStart}${hiddenMiddle}${visibleEnd}`;
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        fetchCustomerData(user);
    } else {
        console.log('User is not logged in');
    }
});

document.getElementById('save-password').addEventListener('click', async () => {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    
    if (currentPassword && newPassword) {
        await updatePasswordHandler(currentPassword, newPassword);
    } else {
        alert("Please enter both current and new password.");
    }
});

document.getElementById('logout-button').addEventListener('click', async () => {
    try {
        await signOut(auth);
        alert("Logged out successfully!");
        window.location.href = 'login.html'; // Redirect to login page
    } catch (error) {
        console.error("Error logging out:", error);
        alert("Error logging out: " + error.message);
    }
});
