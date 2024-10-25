const express = require("express");
const router = express.Router();

const { db, Timestamp, FieldValue } = require("../firebaseAdmin.js");
const { v4: uuidv4 } = require("uuid");

router.put("/", async (req, res) => {
  try {
    const ticketDetails = req.body.selectedItem;
    const chatID = uuidv4(); // Generate ticket ID

    const ticketRef = db.collection("reports").doc(ticketDetails.documentID);

    const timestamp = Timestamp.now();

    const newMessage = {
      ...ticketDetails,
      id: chatID,
      timestamp: timestamp.toDate().toLocaleString(),
      submittedAt: timestamp,
    };

    await ticketRef.update({
      chatHistory: FieldValue.arrayUnion(newMessage),
    });

    res.status(200).json({
      message: "Success!",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send("An error occurred while adding the ticket.", error.message);
  }
});

module.exports = router;
