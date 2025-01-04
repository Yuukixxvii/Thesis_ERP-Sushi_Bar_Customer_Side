import { db } from "../../firebaseconfig.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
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

const markVoucherAsUsed = async () => {
  try {
    const voucherName = localStorage.getItem("voucherName");

    const user = await getCurrentUserInfo();

    const userId = user.uid;
    const vouchersRef = collection(db, "vouchers");
    const q = query(vouchersRef, where("voucherName", "==", voucherName));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach(async (doc) => {
      const voucherRef = doc.ref;
      const voucherData = doc.data();
      const usedBy = voucherData.usedBy || [];
      const activatedBy = voucherData.activatedBy || [];

      if (activatedBy.includes(userId) && !usedBy.includes(userId)) {
        usedBy.push(userId);
        const updatedActivatedBy = activatedBy.filter((id) => id !== userId);
        await updateDoc(voucherRef, {
          usedBy,
        });
      }
    });

    localStorage.removeItem("voucherApplied");
    localStorage.removeItem("voucherDiscount");
    localStorage.removeItem("isPercentageDiscount");
    localStorage.removeItem("voucherName");
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { markVoucherAsUsed };
