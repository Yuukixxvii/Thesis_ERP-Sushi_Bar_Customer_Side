import {
  collection,
  onSnapshot,
  getDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebaseconfig.js";

const getCustomerCartData = async (userInfo) => {
  try {
    // get the user's cart
    const cartDocRef = doc(db, "customerCart", userInfo.uid);
    const cartSnapshot = await getDoc(cartDocRef);

    const userCartData = cartSnapshot.data();

    return userCartData;
  } catch (error) {
    console.error("Error!", error.message);
    return null;
  }
};

export { getCustomerCartData };
