const express = require("express");
const { db, auth, Timestamp } = require("../firebaseAdmin.js");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const googleDetailsObject = req.body.selectedItem;
    const userRef = db.collection("customers").doc(req.user.uid);

    let userData = req.user;

    const userSnapshot = await userRef.get();

    const userDataFromDB = userSnapshot.data();

    // Ensure listOfAddress is preserved
    const listOfAddress = userDataFromDB?.listOfAddress || [];

    userData = {
      ...req.user,
      firstName: googleDetailsObject._tokenResponse.firstName || "",
      lastName: googleDetailsObject._tokenResponse.lastName || "",
    };

    const userObject = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      phoneNumber: userDataFromDB?.phoneNumber || "Not yet assigned",
      email: userData.email,
      emailVerified: userData.email_verified,
      displayName: userData.name,
      disabled: userData.disabled || false,
      address: userDataFromDB?.address || "Not yet assigned",
      uid: userData.uid,
      createdAt: Timestamp.now(),
      listOfAddress,
    };

    await userRef.set({
      ...userObject,
    });

    res.status(200).json({
      message: "Email Address updated successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
