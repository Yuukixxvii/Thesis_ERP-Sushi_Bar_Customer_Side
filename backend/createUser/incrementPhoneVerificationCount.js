const { Router } = require("express");
const { db, FieldValue, Timestamp } = require("../firebaseAdmin.js");
const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp.js");

const router = Router();

router.post("/", async (req, res) => {
  try {
    const customerDocRef = db.collection("customers").doc(req.user.uid);

    const customerDocSnapshot = await customerDocRef.get();

    if (customerDocSnapshot.exists) {
      const customerData = customerDocSnapshot.data();

      const phoneVerificationInfo = customerData.phoneVerificationInfo || {};
      const attempts = phoneVerificationInfo.changePhoneNumAttempts || 0;

      const lastAttemptTime = phoneVerificationInfo.timestamp?.toDate();

      const timestamp = Timestamp.now();
      const convertedToDataTimestamp = convertToDateTimestamp(
        timestamp.toDate()
      );

      if (attempts > 10) {
        if (lastAttemptTime) {
          const diffInHours =
            Math.abs(timestamp.toDate() - lastAttemptTime) / 36e5;

          if (diffInHours < 24) {
            return res
              .status(403)
              .send(
                "Error! You have reached the maximum phone verification attempts for today. Try again after 24 hours."
              );
          }
        }

        // Reset attempts after 24 hours
        await customerDocRef.update({
          "phoneVerificationInfo.changePhoneNumAttempts": 1,
          "phoneVerificationInfo.timestamp": timestamp,
          "phoneVerificationInfo.timestampString": convertedToDataTimestamp,
        });

        return res
          .status(200)
          .json({ message: "Reset successfully!", canProceed: true });
      }
      //   if the attempt is less than 10, proceed and increment the attempt
      else {
        await customerDocRef.update({
          "phoneVerificationInfo.changePhoneNumAttempts":
            FieldValue.increment(1),
          "phoneVerificationInfo.timestamp": timestamp,
          "phoneVerificationInfo.timestampString": convertedToDataTimestamp,
        });

        return res
          .status(200)
          .json({ message: "Updated successfully!", canProceed: true });
      }
    } else {
      return res.status(404).send("Error! Your data does not exist!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
