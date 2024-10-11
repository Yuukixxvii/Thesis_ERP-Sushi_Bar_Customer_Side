const { db, Timestamp } = require("../firebaseAdmin.js");

const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp.js");

const saveToCustomerActionLogs = async (user, description, pageLink) => {
  const timestamp = Timestamp.now();
  const convertedTimestampDateString = convertToDateTimestamp(
    timestamp.toDate()
  );

  console.log("hello save customer");

  // Add to the customerActions collection
  await db.collection("customerActions").add({
    displayName: user.displayName,
    role: user.role,
    branch: user.branch,
    email: user.email,
    uid: user.uid,
    description: description,
    pageLink: pageLink,
    createdAt: timestamp,
    modifiedAtString: convertedTimestampDateString,
  });
  console.log("hello save customer 2");
};

module.exports = {
  saveToCustomerActionLogs,
};
