const express = require("express");
const { db, auth, Timestamp } = require("../firebaseAdmin.js");
const router = express.Router();
const { sendOTPEmail } = require("../nodemailer/sendOTPEmail.js");

const OTP_EXPIRATION_TIME = 1 * 60 * 1000; // 5 minutes

/**
 * Generate a 6-digit OTP
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // Generates a 6-digit OTP
}

router.post("/", async (req, res) => {
  try {
    const email = req.body.selectedItem;

    // Generate a new OTP
    const otp = generateOTP();

    // Store the OTP and expiration time in Firestore (can also be stored in Redis for better security)
    await db
      .collection("customerEmailOTPs")
      .doc(email)
      .set({
        otp,
        expiresAt: Timestamp.fromMillis(Date.now() + OTP_EXPIRATION_TIME), // OTP expires in 5 minutes
      });

    // Send the OTP via email
    await sendOTPEmail(
      { subject: "Your Verification Code", body: `Your OTP is: ${otp}` },
      email
    );

    res.status(200).json({ status: 200, message: "OTP sent successfully!" });
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
