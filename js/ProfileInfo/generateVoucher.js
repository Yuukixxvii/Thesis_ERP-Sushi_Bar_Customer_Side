import { collection, getDocs, doc, updateDoc, getDoc, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db } from "../firebaseconfig.js"; // Adjust the path as needed

document.addEventListener('DOMContentLoaded', async function () {
    const voucherGrid = document.getElementById('voucherGrid');
    const auth = getAuth();
    let userId = "";

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            userId = user.uid;
            const ordersCount = await getUserOrdersCount(userId);
            if (ordersCount >= 2) {
                await fetchVouchers(userId);
            }
        }
    });

    async function getUserOrdersCount(userId) {
        try {
            const ordersRef = collection(db, `customers/${userId}/orders`);
            const q = query(ordersRef, where('orderStatus', '==', 'received'));
            const ordersSnapshot = await getDocs(q);
            return ordersSnapshot.size; // Returns the number of received orders
        } catch (error) {
            console.error("Error fetching orders: ", error);
            return 0;
        }
    }

    async function fetchVouchers(userId) {
        try {
            const querySnapshot = await getDocs(collection(db, "vouchers"));
            querySnapshot.forEach(async (voucherDoc) => {
                const voucher = voucherDoc.data();
                const voucherId = voucherDoc.id;
                const isVoucherUsed = await checkIfVoucherUsed(voucherId, userId);
                const isVoucherActivated = await checkIfVoucherActivated(voucherId, userId);
                addVoucherToGrid(voucher, voucherId, userId, isVoucherUsed, isVoucherActivated);
            });
        } catch (error) {
            console.error("Error fetching vouchers: ", error);
        }
    }

    async function checkIfVoucherUsed(voucherId, userId) {
        const voucherDocRef = doc(db, "vouchers", voucherId);
        const voucherDoc = await getDoc(voucherDocRef);

        if (voucherDoc.exists()) {
            const voucherData = voucherDoc.data();
            return voucherData.usedBy && voucherData.usedBy.includes(userId);
        }
        return false;
    }

    async function checkIfVoucherActivated(voucherId, userId) {
        const voucherDocRef = doc(db, "vouchers", voucherId);
        const voucherDoc = await getDoc(voucherDocRef);

        if (voucherDoc.exists()) {
            const voucherData = voucherDoc.data();
            return voucherData.activatedBy && voucherData.activatedBy.includes(userId);
        }
        return false;
    }

    function addVoucherToGrid(voucher, voucherId, userId, isUsed, isActivated) {
        const voucherCard = document.createElement('div');
        voucherCard.className = 'bg-white p-6 rounded-lg shadow-lg transform transition-transform hover:scale-105 hover:shadow-xl';
        const amountDisplay = voucher.voucherType === 'Discount' ? `${voucher.amount}%` : `₱${voucher.amount}`;
        voucherCard.innerHTML = `
            <h2 class="text-lg font-bold mb-2">${voucher.voucherName}</h2>
            <p class="text-gray-700 mb-2">Type: ${voucher.voucherType}</p>
            <p class="text-gray-700 mb-2">Amount: ${amountDisplay}</p>
            <p class="text-gray-700 mb-2">Expiry Date: ${voucher.expiryDate}</p>
            <button id="voucher-${voucherId}" class="mt-4 ${isUsed || isActivated ? 'bg-gray-500 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'} text-white py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50" ${isUsed || isActivated ? 'disabled' : ''} onclick="useVoucher('${voucherId}', '${userId}')">Use It Now</button>
        `;
        voucherGrid.appendChild(voucherCard);

        // Remove the voucher card if it is used
        if (isUsed) {
            voucherCard.remove();
        }
    }

    async function useVoucher(voucherId, userId) {
        try {
            const voucherDocRef = doc(db, "vouchers", voucherId);
            const voucherDoc = await getDoc(voucherDocRef);

            if (voucherDoc.exists()) {
                const voucherData = voucherDoc.data();
                const usedBy = voucherData.usedBy || [];
                const activatedBy = voucherData.activatedBy || [];

                if (!usedBy.includes(userId) && !activatedBy.includes(userId)) {
                    activatedBy.push(userId);
                    await updateDoc(voucherDocRef, { activatedBy: activatedBy });

                    document.getElementById(`voucher-${voucherId}`).classList.add('bg-gray-500', 'cursor-not-allowed');
                    document.getElementById(`voucher-${voucherId}`).classList.remove('bg-blue-500', 'hover:bg-blue-600');
                    document.getElementById(`voucher-${voucherId}`).disabled = true;

                    alert("Voucher activated!");

                    // Remove voucher from grid
                    document.getElementById(`voucher-${voucherId}`).parentElement.remove();
                } else {
                    alert("You have already activated this voucher.");
                }
            } else {
                alert("Voucher not found.");
            }
        } catch (error) {
            console.error("Error using voucher: ", error);
            alert("Failed to activate the voucher. Please try again.");
        }
    }

    window.useVoucher = useVoucher;
});
