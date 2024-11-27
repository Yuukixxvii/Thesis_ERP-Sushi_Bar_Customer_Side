const express = require("express");
const { db, auth, Timestamp } = require("../firebaseAdmin.js");
const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer");
const router = express.Router();

router.put("/", async (req, res) => {
  try {
    const newEmail = req.body.selectedItem;
    const userRef = db.collection("customers").doc(req.user.uid);

    // Fetch the user document to get the lastUseremailChange timestamp
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).send("User not found");
    }

    // Check if the new email already exists in the database
    const wholeUserRef = db
      .collection("customers")
      .where("email", "==", newEmail)
      .limit(1);

    const sameEmailSnapshot = await wholeUserRef.get();

    if (sameEmailSnapshot.empty) {
      // Proceed with the display email update
      await auth.updateUser(req.user.uid, {
        email: newEmail,
        emailVerified: true,
      });

      await userRef.update({
        email: newEmail,
        emailVerified: true,
      });

      const description = `updated their email to ${newEmail}.`;

      // Save the action to the customer logs
      await saveToCustomerActionLogs(
        req.user,
        description,
        `/renderDashboard/customerActionLogsPage`
      );

      await auth.revokeRefreshTokens(req.user.uid); // This will force customer to sign out due to security

      res.status(200).json({
        message: "Email Address updated successfully!",
      });
    } else {
      res.status(403).send("Customer with the same email already exists!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
