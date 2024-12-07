const express = require("express");
const { db, auth, Timestamp } = require("../firebaseAdmin.js");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const customerObject = req.body.selectedItem;

    const { email, otp } = customerObject;

    // Retrieve the stored OTP for this email
    const otpDoc = await db.collection("customerEmailOTPs").doc(email).get();
    if (!otpDoc.exists) {
      return res.status(403).json({ message: "Invalid or expired OTP." });
    }

    const { otp: storedOtp, expiresAt } = otpDoc.data();
    const currentTime = Date.now();

    if (storedOtp !== otp) {
      return res.status(403).send("Incorrect OTP.");
    }

    if (currentTime > expiresAt.toMillis()) {
      return res
        .status(403)
        .send(
          "OTP has expired. Please reload the page and submit your email again."
        );
    }

    // If OTP is valid, delete it from Firestore (or Redis)
    await db.collection("customerEmailOTPs").doc(email).delete();

    res
      .status(200)
      .json({ status: 200, message: "OTP verified successfully!" });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
