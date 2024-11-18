import { collection, query, onSnapshot, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { storage, db, auth } from "../firebaseconfig.js";


function isCustomerLoggedIn() {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            if (window.location.pathname === "/" || window.location.pathname.endsWith("homepage.html")) {
                window.location.href = 'SpecificUserHomePage.html';
            }
        }
    });
};

function isCustomerLoggedOut() {
    onAuthStateChanged(auth, (user) => {
        if (!user) {
            if (window.location.pathname !== "/" && !window.location.pathname.endsWith("homepage.html")) {
                showLoginModal(); // Show modal instead of alert
            }
        }
    });
};

// Function to display the modal
function showLoginModal() {
    const modalHtml = `
        <div id="login-modal" class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-75 z-50">
            <div class="bg-gradient-to-r from-green-700 via-green-600 to-green-500 rounded-3xl p-8 shadow-2xl max-w-sm w-full text-center text-white">
                <h2 class="text-2xl font-bold mb-4 tracking-wide">
                    🔒 Please Log In
                </h2>
                <p class="mb-6">
                    Access to this page is restricted. Please log in to continue.
                </p>
                <div class="flex justify-center space-x-4">
                    <button 
                        id="login-modal-login" 
                        class="font-serif font-semibold text-lg px-6 py-2 bg-gradient-to-r from-green-500 to-green-400 text-white rounded-full font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all 
                        hover:bg-gradient-to-r hover:from-yellow-600 hover:to-yellow-500 hover:text-black">
                        Log In
                    </button>
                    <button id="close-modal" class="font-serif font-semibold text-lg px-6 py-2 bg-gray-200 text-gray-800 rounded-full font-medium shadow hover:shadow-md hover:bg-black hover:text-white transition-all">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;

    // Append modal to the body
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // Add event listeners to buttons
    document.getElementById("login-modal-login").addEventListener("click", () => {
        window.location.href = '/'; // Redirect to the login page
    });
    document.getElementById("close-modal").addEventListener("click", () => {
        document.getElementById("login-modal").remove(); // Close modal
        window.location.href = '/'; // Redirect to homepage
    });
}


export { isCustomerLoggedIn, isCustomerLoggedOut };

