import {
  collection,
  query,
  onSnapshot,
  where,
  getDocs,
  getDoc,
  updateDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../../firebaseconfig.js";

const fetchActivatedVouchers = async (userId) => {
  try {
    const vouchersRef = collection(db, "vouchers");
    const q = query(
      vouchersRef,
      where("activatedBy", "array-contains", userId)
    );
    const querySnapshot = await getDocs(q);
    const activatedVouchers = [];
    querySnapshot.forEach((doc) => {
      activatedVouchers.push({ id: doc.id, ...doc.data() });
    });
    return activatedVouchers;
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { fetchActivatedVouchers };
