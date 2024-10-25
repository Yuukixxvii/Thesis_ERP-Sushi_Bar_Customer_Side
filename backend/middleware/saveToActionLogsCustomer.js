const { db, Timestamp } = require("../firebaseAdmin.js");

const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp.js");

const saveToCustomerActionLogs = async (user, description, pageLink) => {
  const timestamp = Timestamp.now();
  const convertedTimestampDateString = convertToDateTimestamp(
    timestamp.toDate()
  );

  // Add to the customerActions collection
  await db.collection("customerActions").add({
    displayName: user.name,
    role: user.role || "customer",
    branch: user.branch || "N/A",
    email: user.email,
    uid: user.uid,
    description: description,
    pageLink: pageLink,
    createdAt: timestamp,
    modifiedAtString: convertedTimestampDateString,
  });
};

module.exports = {
  saveToCustomerActionLogs,
};
