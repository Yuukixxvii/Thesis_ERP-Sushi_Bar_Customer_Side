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
                alert("Please login first.");
                window.location.href = '/';
            }
        }
    });
};


export { isCustomerLoggedIn, isCustomerLoggedOut };

