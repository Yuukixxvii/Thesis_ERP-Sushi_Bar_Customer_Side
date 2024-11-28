const express = require("express");
const { db, auth, Timestamp } = require("../firebaseAdmin.js");
const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer");
const router = express.Router();

//TODO: get the old address here to display in the logs for complete info
router.put("/", async (req, res) => {
  try {
    const newAddress = req.body.selectedItem;

    const userRef = db.collection("customers").doc(req.user.uid);

    userRef.update({
      address: newAddress,
    });

    const description = `updated their address to ${newAddress}.`;

    // Save the action to the customer logs
    await saveToCustomerActionLogs(
      req.user,
      description,
      `/renderDashboard/customerActionLogsPage`
    );

    res.status(200).json({
      message: "Address updated successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
