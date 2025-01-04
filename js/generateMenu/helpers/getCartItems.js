import {
  collection,
  onSnapshot,
  getDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../../firebaseconfig.js";

const getCartItems = async (userInfo) => {
  try {
    // get the user's cart
    const cartDocRef = doc(db, "customerCart", userInfo.uid);
    const cartSnapshot = await getDoc(cartDocRef);

    const userCartData = cartSnapshot.data();

    const cartItems = userCartData.cartItems || [];
    return cartItems;
  } catch (error) {
    console.error("Error!", error.message);
    return [];
  }
};

export { getCartItems };
