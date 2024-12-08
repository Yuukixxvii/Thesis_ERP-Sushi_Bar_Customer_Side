const express = require("express");
const { db, auth, Timestamp, FieldValue } = require("../firebaseAdmin.js");
const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer");
const router = express.Router();

//TODO: get the old address here to display in the logs for complete info
router.post("/", async (req, res) => {
  try {
    const newAddress = req.body.selectedItem;

    const { coordinates, fullAddress, pinAddress } = newAddress;

    const { region, city, barangay, streetAddress } = fullAddress;

    const userRef = db.collection("customers").doc(req.user.uid);

    userRef.update({
      listOfAddress: FieldValue.arrayUnion({
        coordinates: {
          lat: parseFloat(coordinates.lat),
          lng: parseFloat(coordinates.lng),
        },
        region,
        city,
        barangay,
        streetAddress,
        pinAddress,
      }),
    });

    const description = `added another address to ${newAddress}.`;

    // Save the action to the customer logs
    await saveToCustomerActionLogs(
      req.user,
      description,
      `/renderDashboard/customerActionLogsPage`
    );

    res.status(200).json({
      message: "Address successfully added!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
