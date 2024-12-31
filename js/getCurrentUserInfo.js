import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "./firebaseconfig.js";

const getCurrentUserInfo = () => {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        resolve(user); // Resolve with the user object
      } else {
        reject(null); // Reject with null if no user is logged in
      }
    });
  });
};

export { getCurrentUserInfo };
