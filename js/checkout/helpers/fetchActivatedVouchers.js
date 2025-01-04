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
