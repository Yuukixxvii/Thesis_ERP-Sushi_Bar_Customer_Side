const express = require("express");
const { db, auth, Timestamp, FieldValue } = require("../firebaseAdmin.js");
const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer");
const router = express.Router();

router.put("/", async (req, res) => {
  try {
    const newAddress = req.body.selectedItem;

    const userRef = db.collection("customers").doc(req.user.uid);

    const { coordinates, fullAddress, pinAddress, selectedAddress } =
      newAddress;

    const { region, city, barangay, streetAddress } = fullAddress;

    const userSnapshot = await userRef.get();

    if (userSnapshot.exists) {
      const customerData = userSnapshot.data();
      const addressList = customerData.listOfAddress || [];

      // Find the index of the address to update
      const addressIndex = addressList.findIndex(
        (address) => address.pinAddress === selectedAddress
      );

      if (addressIndex !== -1) {
        // Update the specific address
        addressList[addressIndex] = {
          ...addressList[addressIndex], // keep existing fields intact
          coordinates: {
            lat: parseFloat(coordinates.lat),
            lng: parseFloat(coordinates.lng),
          },
          region,
          city,
          barangay,
          streetAddress,
          pinAddress, // update pinAddress if it's being changed
        };

        // Update the entire list in Firestore
        await userRef.update({
          listOfAddress: addressList,
        });

        const description = `updated their address for ${pinAddress}.`;

        // Save the action to the customer logs
        await saveToCustomerActionLogs(
          req.user,
          description,
          `/renderDashboard/customerActionLogsPage`
        );

        res.status(200).json({
          message: "Address updated successfully!",
        });
      } else {
        res.status(404).json({ message: "Address not found!" });
      }
    } else {
      res.status(404).json({ message: "Customer document not found!" });
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Internal Server Error!", error: error.message });
  }
});

module.exports = router;
