const express = require("express");
const { db } = require("../firebaseAdmin.js");
const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer");
const router = express.Router();

router.put("/", async (req, res) => {
  try {
    const newNumber = req.body.selectedItem;

    const userRef = db.collection("customers").doc(req.user.uid);

    await userRef.update({
      phoneNumber: newNumber,
      emailVerified: true,
    });

    const description = `updated their number to ${newNumber}.`;

    // save to customer logs since its an important change.
    await saveToCustomerActionLogs(
      req.user,
      description,
      `/renderDashboard/customerActionLogsPage`
    );

    res.status(200).json({
      message: "Phone number updated successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
