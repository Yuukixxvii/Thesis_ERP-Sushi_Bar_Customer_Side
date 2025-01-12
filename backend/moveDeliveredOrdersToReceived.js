const cron = require("node-cron");
const { db } = require("./firebaseAdmin.js");

// Run this CRON job every 3 days
// "0 0 */7 * *", - 7 days interval
// "*/30 * * * * *" - 30 seconds interval

async function processBatch(batchOps) {
  const BATCH_LIMIT = 500;
  let currentBatch = db.batch();
  let counter = 0;

  for (const op of batchOps) {
    op(currentBatch);
    counter++;

    if (counter === BATCH_LIMIT) {
      await currentBatch.commit();
      currentBatch = db.batch();
      counter = 0;
    }
  }

  if (counter > 0) {
    await currentBatch.commit();
  }
}

cron.schedule("0 0 */7 * *", async () => {
  console.log("CRON job started at", new Date().toISOString());

  const codOrdersRef = db
    .collection("codOrders")
    .where("orderStatus", "==", "Delivered");

  const paidOrdersRef = db
    .collection("paidOrders")
    .where("orderStatus", "in", ["Delivered", "Ready for Pickup"]);

  try {
    const batchOps = [];

    // Process COD Orders
    const codOrdersSnapshot = await codOrdersRef.get();
    codOrdersSnapshot.forEach((codOrdersDoc) => {
      const orderDetails = codOrdersDoc.data();

      // Update orderStatus in codOrders
      batchOps.push((batch) =>
        batch.update(codOrdersDoc.ref, { orderStatus: "Received" })
      );

      // Create a document in receivedOrders
      const receivedOrderData = { ...orderDetails, orderStatus: "Received" };
      batchOps.push((batch) =>
        batch.set(
          db.collection("receivedOrders").doc(codOrdersDoc.id),
          receivedOrderData
        )
      );
    });

    // Process Paid Orders
    const paidOrdersSnapshot = await paidOrdersRef.get();
    paidOrdersSnapshot.forEach((paidOrdersDoc) => {
      const orderDetails = paidOrdersDoc.data();

      // Update orderStatus in paidOrders
      batchOps.push((batch) =>
        batch.update(paidOrdersDoc.ref, { orderStatus: "Received" })
      );

      // Create a document in receivedOrders
      const receivedOrderData = { ...orderDetails, orderStatus: "Received" };
      batchOps.push((batch) =>
        batch.set(
          db.collection("receivedOrders").doc(paidOrdersDoc.id),
          receivedOrderData
        )
      );
    });

    await processBatch(batchOps);

    console.log("Orders updated and logged to receivedOrders successfully.");
  } catch (error) {
    console.error("Error updating orders:", error);
  }
});
