import { collection, getDocs, getDoc, doc, query, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from "../firebaseconfig.js";

document.addEventListener('DOMContentLoaded', async () => {
    const ordersContainer = document.getElementById('order-history-tbody');
    const modal = document.getElementById('order-details-modal');
    const modalContent = document.getElementById('order-details-content');
    const closeModalButton = document.getElementById('close-modal');
    const searchInput = document.getElementById('search-input');
    const previousPageButton = document.getElementById('previous-page');
    const nextPageButton = document.getElementById('next-page');
    const currentPageSpan = document.getElementById('current-page');
    const totalPagesSpan = document.getElementById('total-pages');

    let currentPage = 1;
    const ordersPerPage = 4;
    let allOrders = [];
    let filteredOrders = [];

    async function fetchOrderHistory(userID) {
        const ordersRef = collection(db, `customers/${userID}/orders`);
        const ordersSnapshot = await getDocs(ordersRef);

        allOrders = [];
        ordersSnapshot.forEach((doc) => {
            const orderData = { id: doc.id, ...doc.data() };
            allOrders.push(orderData);
        });

        filteredOrders = allOrders;
        renderOrders();
    }

    function renderOrders() {
        const startIndex = (currentPage - 1) * ordersPerPage;
        const endIndex = startIndex + ordersPerPage;
        const ordersToDisplay = filteredOrders.slice(startIndex, endIndex);

        let ordersHTML = '';
        ordersToDisplay.forEach((orderData) => {
            ordersHTML += `
                <tr>
                    <td class="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white">${orderData.referenceNumber}</td>
                    <td class="px-12 py-4 text-sm text-gray-700 dark:text-gray-200">${orderData.billingName}</td>
                    <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">${orderData.orderType}, ${orderData.orderStatus}</td>
                    <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">${orderData.paymentMethod}</td>
                    <td class="px-4 py-4 text-sm text-gray-700 dark:text-gray-200">${orderData.orderAmount}</td>
                    <td class="px-4 py-4 text-sm">
                        <button data-order-id="${orderData.id}" class="view-details-button px-3 py-1 text-white bg-green-600 rounded-md hover:bg-green-700 transition duration-300">View Details</button>
                    </td>
                </tr>
            `;
        });

        ordersContainer.innerHTML = ordersHTML;

        document.querySelectorAll('.view-details-button').forEach(button => {
            button.addEventListener('click', async (event) => {
                const orderId = event.target.getAttribute('data-order-id');
                await showOrderDetails(orderId);
            });
        });

        updatePagination();
    }

    function updatePagination() {
        const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
        totalPagesSpan.textContent = totalPages;
        currentPageSpan.textContent = currentPage;

        previousPageButton.disabled = currentPage === 1;
        nextPageButton.disabled = currentPage === totalPages;
    }

    async function showOrderDetails(orderId) {
        const orderDoc = await getDoc(doc(db, `customers/${auth.currentUser.uid}/orders/${orderId}`));
        const orderData = orderDoc.data();

        let orderDetailsHTML = `
            <p class="mb-2"><strong>Reference Number:</strong> ${orderData.referenceNumber}</p>
            <p class="mb-2"><strong>Billing Name:</strong> ${orderData.billingName}</p>
            <p class="mb-2"><strong>Billing Email:</strong> ${orderData.billingEmail}</p>
            <p class="mb-2"><strong>Order Type:</strong> ${orderData.orderType}</p>
            <p class="mb-2"><strong>Order Status:</strong> ${orderData.orderStatus}</p>
            <p class="mb-2"><strong>Payment Method:</strong> ${orderData.paymentMethod}</p>
            <p class="mb-2"><strong>Order Amount:</strong> ${orderData.orderAmount}</p>
            <p class="mb-2"><strong>Paid At:</strong> ${orderData.paidAtDate}</p>
            <h3 class="text-lg font-bold mt-4 mb-2">Cart Items:</h3>
        `;

        orderData.cartItems.forEach(item => {
            orderDetailsHTML += `
                <div class="mb-2">
                    <p><strong>Item:</strong> ${item.name}</p>
                    <p><strong>Price:</strong> ${item.price}</p>
                    <p><strong>Quantity:</strong> ${item.quantity}</p>
                </div>
            `;
        });

        modalContent.innerHTML = orderDetailsHTML;
        modal.classList.remove('hidden');
    }

    closeModalButton.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    previousPageButton.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderOrders();
        }
    });

    nextPageButton.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderOrders();
        }
    });

    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        filteredOrders = allOrders.filter(order => order.referenceNumber.toLowerCase().includes(searchTerm));
        currentPage = 1;
        renderOrders();
    });

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            await fetchOrderHistory(user.uid);
        } else {
            ordersContainer.innerHTML = '<tr><td colspan="6" class="text-center text-gray-500 py-4">No orders found.</td></tr>';
        }
    });
});
