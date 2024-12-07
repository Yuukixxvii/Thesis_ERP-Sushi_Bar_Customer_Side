const cron = require("node-cron");
const { db } = require("./firebaseAdmin.js");

// Run this CRON job every 3 days
// "0 0 */3 * *", - 3 days interval
// "*/30 * * * * *" - 30 seconds interval

cron.schedule("0 0 */3 * *", async () => {
  const codOrdersRef = db
    .collection("codOrders")
    .where("orderStatus", "==", "Delivered");

  const paidOrdersRef = db
    .collection("paidOrders")
    .where("orderStatus", "==", "Delivered");

  try {
    const batch = db.batch();

    // Process COD Orders
    const codOrdersSnapshot = await codOrdersRef.get();
    codOrdersSnapshot.forEach((codOrdersDoc) => {
      const orderDetails = codOrdersDoc.data();

      // Update orderStatus in codOrders
      batch.update(codOrdersDoc.ref, { orderStatus: "Received" });

      // Create a document in receivedOrders
      const receivedOrderData = { ...orderDetails, orderStatus: "Received" };
      batch.set(
        db.collection("receivedOrders").doc(codOrdersDoc.id),
        receivedOrderData
      );
    });

    // Process Paid Orders
    const paidOrdersSnapshot = await paidOrdersRef.get();
    paidOrdersSnapshot.forEach((paidOrdersDoc) => {
      const orderDetails = paidOrdersDoc.data();

      // Update orderStatus in paidOrders
      batch.update(paidOrdersDoc.ref, { orderStatus: "Received" });

      // Create a document in receivedOrders
      const receivedOrderData = { ...orderDetails, orderStatus: "Received" };
      batch.set(
        db.collection("receivedOrders").doc(paidOrdersDoc.id),
        receivedOrderData
      );
    });

    await batch.commit();
    console.log("Orders updated and logged to receivedOrders successfully.");
  } catch (error) {
    console.error("Error updating orders:", error);
  }
});
