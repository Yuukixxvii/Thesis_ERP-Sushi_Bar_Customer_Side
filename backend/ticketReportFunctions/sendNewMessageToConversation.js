const express = require("express");
const router = express.Router();

const { db, Timestamp, FieldValue } = require("../firebaseAdmin.js");
const { v4: uuidv4 } = require("uuid");

router.put("/", async (req, res) => {
  try {
    const ticketDetails = req.body.selectedItem;
    const chatID = uuidv4(); // Generate ticket ID

    const ticketRef = db.collection("reports").doc(ticketDetails.documentID);

    const docSnapshot = await ticketRef.get();

    if (docSnapshot.exists) {
      const ticketData = docSnapshot.data();

      if (ticketData.status === "resolved") {
        return res
          .status(403)
          .send(
            `This ticket is resolved. Create a new ticket if there are other concerns.`
          );
      }

      if (ticketData.status === "closed") {
        return res
          .status(403)
          .send(
            `This ticket is closed. Create a new ticket if there are other concerns.`
          );
      }

      const timestamp = Timestamp.now();

      const options = {
        timeZone: "Asia/Manila", // Replace with the desired Asia time zone
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true, // Use 24-hour format, set to true if you prefer 12-hour format with AM/PM
      };
      const formattedTimestamp = new Intl.DateTimeFormat(
        "en-US",
        options
      ).format(timestamp.toDate());

      const newMessage = {
        ...ticketDetails,
        id: chatID,
        timestamp: formattedTimestamp, // Now explicitly formatted in the Asia time zone
        submittedAt: timestamp,
      };

      await ticketRef.update({
        chatHistory: FieldValue.arrayUnion(newMessage),
      });

      res.status(200).json({
        message: "Success!",
      });
    } else {
      console.log(
        `Document with ID ${ticketDetails.documentID} does not exist.`
      );
      return res.status(404).send("Ticket does not exist!");
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send("An error occurred while adding the ticket.", error.message);
  }
});

module.exports = router;
