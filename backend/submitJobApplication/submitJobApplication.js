const express = require("express");
const router = express.Router();

const { db, Timestamp } = require("../firebaseAdmin.js");

router.post("/", async (req, res) => {
  try {
    const jobApplicationDetails = req.body.selectedItem;

    const jobApplicationRef = db.collection("jobApplication");

    await jobApplicationRef.add({
      ...jobApplicationDetails,
      customerID: req.user.uid,
      approvalStatus: [],
      status: "pending",
      createdAt: Timestamp.now(),
    });

    res.status(200).json({
      message: "Success!",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send(
        "An error occurred while adding the jobApplication.",
        error.message
      );
  }
});

module.exports = router;
