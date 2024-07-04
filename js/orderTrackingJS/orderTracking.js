import { collection, query, onSnapshot, where, getDocs, doc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from "../firebaseconfig.js";

async function trackOrder() {
    const orderNumber = document.getElementById('reference-number').value;

    const modalContainer = document.getElementById("modalContainer");

    if (!orderNumber) {
        alert('Please enter a valid reference number');
        modalContainer.classList.add("hidden");
        return;
    }

    modalContainer.classList.remove("hidden");

    document.getElementById('order-status').innerHTML = `
        <div class="text-center w-full">
            <svg class="animate-spin h-8 w-8 text-yellow-300 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-100" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <p class="neon-text">Tracking your order...</p>
        </div>
    `;

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            const userID = user.uid;
            const userDocRef = doc(db, `customers/${userID}`);
            const ordersCollectionRef = collection(userDocRef, 'orders');
            const q = query(ordersCollectionRef, where('referenceNumber', '==', orderNumber));

            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                modalContainer.classList.add("hidden");
                setTimeout(() => {
                    alert('No order found with the given reference number');
                }, 300)
                return;
            }

            querySnapshot.forEach((doc) => {
                const orderData = doc.data();
                const orderId = doc.id;

                // You can now use orderData and orderId as needed
                console.log(orderData);

                let statusHtml = '';
                let status1Class = 'bg-gray-300';
                let status2Class = 'bg-gray-300';
                let status3Class = 'bg-gray-300';
                let status4Class = 'bg-gray-300';
                let status5Class = 'bg-gray-300';

                // Update the UI with order details
                if (orderData.assignedDriver === "none") {
                    // bg-green-500 for Order Placed.
                    status1Class = 'bg-green-500';
                     // bg-yellow-500 for shipped.
                     status4Class = 'bg-gray-300';
                     status5Class = 'bg-gray-300';
                     statusHtml = `
                         <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                         <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                             <div class="flex flex-col items-center mb-4">
                                 <div class="w-12 h-12 rounded-full ${status1Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                 <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                 <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                             </div>
                             <div class="flex flex-col items-center mb-4">
                                 <div class="w-12 h-12 rounded-full ${status2Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                 <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                 <p class="text-gray-400 text-sm text-center">Processing order.</p>
                             </div>
                             <div class="flex flex-col items-center mb-4">
                                 <div class="w-12 h-12 rounded-full ${status3Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                 <p class="font-semibold text-gray-300 text-center">Shipped</p>
                                 <p class="text-gray-400 text-sm text-center">Order shipped.</p>
                             </div>
                             <div class="flex flex-col items-center mb-4">
                                 <div class="w-12 h-12 rounded-full ${status4Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                 <p class="font-semibold text-gray-300 text-center">Out for Delivery</p>
                                 <p class="text-gray-400 text-sm text-center">Out for delivery.</p>
                             </div>
                             <div class="flex flex-col items-center mb-4">
                                 <div class="w-12 h-12 rounded-full ${status5Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                                 <p class="font-semibold text-gray-300 text-center">Delivered</p>
                                 <p class="text-gray-400 text-sm text-center">Order delivered.</p>
                             </div>
                         </div>
                     `;
                } else if (typeof orderData.assignedDriver === 'object') {
                    // bg-green-500 for order processed.
                    status1Class = 'bg-green-500';
                    status2Class = 'bg-green-500';

                    if (orderData.orderStatus === `Ready for ${orderData.orderType}`) {
                        // bg-green-500 for shipped.
                        status3Class = 'bg-green-500';

                        if (orderData.orderType === 'Pickup') {
                            // TODO: if the orderData.orderType is Pickup, then cut the order status to just 4 divs.
                            status4Class = 'bg-green-500';
                            statusHtml = `
                                <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                                <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status1Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                        <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status2Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                        <p class="text-gray-400 text-sm text-center">Processing order.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status3Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                        <p class="font-semibold text-gray-300 text-center">Ready</p>
                                        <p class="text-gray-400 text-sm text-center">Ready for Pickup</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status4Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                        <p class="font-semibold text-gray-300 text-center">Finished</p>
                                        <p class="text-gray-400 text-sm text-center">Order picked up</p>
                                    </div>
                                </div>
                            `;
                        } else {
                            // bg-yellow-500 for shipped.
                            status4Class = 'bg-gray-300';
                            status5Class = 'bg-gray-300';
                            statusHtml = `
                                <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                                <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status1Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                        <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status2Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                        <p class="text-gray-400 text-sm text-center">Processing order.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status3Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                        <p class="font-semibold text-gray-300 text-center">Shipped</p>
                                        <p class="text-gray-400 text-sm text-center">Order shipped.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status4Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                        <p class="font-semibold text-gray-300 text-center">Out for Delivery</p>
                                        <p class="text-gray-400 text-sm text-center">Out for delivery.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full ${status5Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                                        <p class="font-semibold text-gray-300 text-center">Delivered</p>
                                        <p class="text-gray-400 text-sm text-center">Order delivered.</p>
                                    </div>
                                </div>
                            `;
                        }
                    }
                    else if(orderData.orderStatus === "Not yet ready for Pickup" && orderData.orderType === "Pickup") {
                        // status4Class = 'bg-green-500';
                        statusHtml = `
                            <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                            <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status1Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                    <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                    <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status2Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                    <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                    <p class="text-gray-400 text-sm text-center">Processing order.</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                    <p class="font-semibold text-gray-300 text-center">Ready</p>
                                    <p class="text-gray-400 text-sm text-center">Ready for Pickup</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status4Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                    <p class="font-semibold text-gray-300 text-center">Finished</p>
                                    <p class="text-gray-400 text-sm text-center">Order picked up</p>
                                </div>
                            </div>
                            `;
                    }
                    else if(orderData.orderStatus === "Out For Delivery" && orderData.orderType === "Delivery") {
                        status5Class = 'bg-gray-300';
                            statusHtml = `
                                <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                                <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                        <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                        <p class="text-gray-400 text-sm text-center">Processing order.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                        <p class="font-semibold text-gray-300 text-center">Shipped</p>
                                        <p class="text-gray-400 text-sm text-center">Order shipped.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                        <p class="font-semibold text-gray-300 text-center">Out for Delivery</p>
                                        <p class="text-gray-400 text-sm text-center">Out for delivery.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                                        <p class="font-semibold text-gray-300 text-center">Delivered</p>
                                        <p class="text-gray-400 text-sm text-center">Order delivered.</p>
                                    </div>
                                </div>
                            `;
                    }
                    else if((orderData.orderStatus === "Delivered" || orderData.orderStatus === "Complete" ) && orderData.orderType === "Delivery") {
                        status5Class = 'bg-gray-300';
                            statusHtml = `
                                <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                                <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                        <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                        <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                        <p class="text-gray-400 text-sm text-center">Processing order.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                        <p class="font-semibold text-gray-300 text-center">Shipped</p>
                                        <p class="text-gray-400 text-sm text-center">Order shipped.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                        <p class="font-semibold text-gray-300 text-center">Out for Delivery</p>
                                        <p class="text-gray-400 text-sm text-center">Out for delivery.</p>
                                    </div>
                                    <div class="flex flex-col items-center mb-4">
                                        <div class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                                        <p class="font-semibold text-gray-300 text-center">Delivered</p>
                                        <p class="text-gray-400 text-sm text-center">Order delivered.</p>
                                    </div>
                                </div>
                            `;
                    }
                    else {
                        // bg-yellow-500 for shipped.
                        status3Class = 'bg-yellow-500';
                        statusHtml = `
                            <h2 class="text-3xl font-bold text-yellow-400 mb-4 text-center">Order Status</h2>
                            <div class="flex flex-col md:flex-row items-center md:items-start md:justify-center md:space-x-6">
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status1Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">1</div>
                                    <p class="font-semibold text-gray-300 text-center">Order Placed</p>
                                    <p class="text-gray-400 text-sm text-center">Placed successfully.</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status2Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">2</div>
                                    <p class="font-semibold text-gray-300 text-center">Order Processed</p>
                                    <p class="text-gray-400 text-sm text-center">Processing order.</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status3Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">3</div>
                                    <p class="font-semibold text-gray-300 text-center">Shipped</p>
                                    <p class="text-gray-400 text-sm text-center">Order shipped.</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status4Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">4</div>
                                    <p class="font-semibold text-gray-300 text-center">Out for Delivery</p>
                                    <p class="text-gray-400 text-sm text-center">Out for delivery.</p>
                                </div>
                                <div class="flex flex-col items-center mb-4">
                                    <div class="w-12 h-12 rounded-full ${status5Class} flex items-center justify-center text-white font-bold mb-2 shadow-lg">5</div>
                                    <p class="font-semibold text-gray-300 text-center">Delivered</p>
                                    <p class="text-gray-400 text-sm text-center">Order delivered.</p>
                                </div>
                            </div>
                        `;
                    }
                }
                document.getElementById('order-status').innerHTML = statusHtml;
                if(orderData.orderType === "Delivery") {
                        document.getElementById("modalContainer").innerHTML = `
                            <button class="btn" onclick="my_modal_5.showModal()">View Assigned Driver</button>
                            <dialog id="my_modal_5" class="modal modal-bottom sm:modal-middle">
                                <div class="modal-box">
                                    <h3 class="text-lg font-bold">
                                        ${typeof orderData.assignedDriver === 'object' ? orderData.assignedDriver.driverName : orderData.assignedDriver}
                                    </h3>
                                    <p class="py-4">
                                        ${typeof orderData.assignedDriver === 'object' ? orderData.assignedDriver.contactNumber : 'Press ESC key or click the button below to close'}
                                    </p>
                                    ${orderData.orderType === "Delivery" && orderData.orderStatus === "Out For Delivery" ? `
                                      <p class="py-4"> The driver will deliver the product within the day. Please keep your lines open. </p>
                                    ` : ''}
                                    <div class="modal-action">
                                        <form method="dialog">
                                            <button class="btn">Close</button>
                                        </form>
                                    </div>
                                </div>
                            </dialog>
                        `;
                }
                else {
                    document.getElementById("modalContainer").innerHTML = `
                        
                        `;
                }
            });
        } else {
            alert('User not logged in');
        }
    });
}

function toggleDrawer() {
    var drawer = document.getElementById("mega-menu-full-image");
    drawer.classList.toggle("hidden");
    drawer.classList.toggle("block");
}

window.addEventListener('scroll', function() {
    var scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
    var viewportHeight = window.innerHeight;
    var threshold = viewportHeight / 150;
    if (scrollPosition > threshold) {
        document.getElementById('footer').style.display = 'block';
    } else {
        document.getElementById('footer').style.display = 'none';
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const trackOrderBtn = document.getElementById("trackOrderBtn");
    trackOrderBtn.addEventListener("click", () => {
        trackOrder();
    })
});
