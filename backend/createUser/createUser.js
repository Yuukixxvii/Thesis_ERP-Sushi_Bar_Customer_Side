const { initializeApp, applicationDefault } = require("firebase-admin/app");
const {
  getFirestore,
  Timestamp,
} = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

const db = getFirestore();

const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const userData = req.body;

    let username = userData.firstName + userData.lastName;

    const userRecord = await getAuth().createUser({
      email: userData.email,
      emailVerified: false,
      password: userData.password,
      displayName: username,
      disabled: false,
    });

    const creationTimestamp = Timestamp.now();

    await db.collection("customers").doc(userRecord.uid).set({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userRecord.email,
      emailVerified: userRecord.emailVerified,
      displayName: userRecord.displayName,
      disabled: userRecord.disabled,
      uid: userRecord.uid,
      createdAt: creationTimestamp,
    });

    res.status(200).json({ message: "User created successfully!" });
  } catch (err) {
    console.log(err);
    res.status(409).json({ message: err.message });
  }
});

module.exports = router;
