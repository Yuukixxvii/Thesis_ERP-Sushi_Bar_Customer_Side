const express = require("express");
const { db, auth, Timestamp } = require("../firebaseAdmin.js");
const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer");
const router = express.Router();

router.put("/", async (req, res) => {
  try {
    const newName = req.body.selectedItem;
    const userRef = db.collection("customers").doc(req.user.uid);

    // Fetch the user document to get the lastUsernameChange timestamp
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).send("User not found");
    }

    const userData = userDoc.data();
    const lastUsernameChange = userData.lastUsernameChange
      ? userData.lastUsernameChange.toDate()
      : null;

    // Check if 15 days have passed since the last username change
    if (lastUsernameChange) {
      const currentTime = new Date();
      const timeDiff = currentTime - lastUsernameChange;
      const daysDiff = timeDiff / (1000 * 3600 * 24); // Convert ms to days

      if (daysDiff < 15) {
        return res
          .status(403)
          .send(
            `You can only change your display name once every 15 days. Please try again in ${Math.ceil(
              15 - daysDiff
            )} days.`
          );
      }
    }

    // Check if the new name already exists in the database
    const wholeUserRef = db
      .collection("customers")
      .where("displayName", "==", newName)
      .limit(1);

    const sameNameSnapshot = await wholeUserRef.get();

    if (sameNameSnapshot.empty) {
      // Proceed with the display name update
      await auth.updateUser(req.user.uid, {
        displayName: newName,
        emailVerified: true,
      });

      await userRef.update({
        displayName: newName,
        emailVerified: true,
        lastUsernameChange: Timestamp.now(), // Update lastUsernameChange to current time
      });

      const description = `updated their name to ${newName}.`;

      // Save the action to the customer logs
      await saveToCustomerActionLogs(
        req.user,
        description,
        `/renderDashboard/customerActionLogsPage`
      );

      res.status(200).json({
        message: "Full name updated successfully!",
      });
    } else {
      res.status(403).send("Customer with the same name already exists!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
