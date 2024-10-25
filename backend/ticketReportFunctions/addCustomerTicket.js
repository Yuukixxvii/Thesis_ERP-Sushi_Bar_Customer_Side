const express = require("express");
const router = express.Router();

const { db, Timestamp } = require("../firebaseAdmin.js");

const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer.js");

const { v4: uuidv4 } = require("uuid");

// helper function for generating ticketID
function generateTicketID() {
  // Generate a UUID and take the first 8 characters after the prefix
  const uniqueID = uuidv4().replace(/-/g, "").substring(0, 8);
  return `CT-${uniqueID}`;
}

router.post("/", async (req, res) => {
  try {
    const ticketDetails = req.body.selectedItem;
    const ticketID = generateTicketID(); // Generate ticket ID

    const ticketRef = db.collection("reports");

    await ticketRef.add({
      ...ticketDetails,
      ticketID,
      createdAt: Timestamp.now(),
      customerID: req.user.uid,
      chatHistory: [],
      status: "pending",
    });

    const description = `created a ticket ${ticketID} about ${ticketDetails.reportCategory}`;
    await saveToCustomerActionLogs(
      req.user,
      description,
      `/renderDashboard/customerTicketsPage`
    );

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
