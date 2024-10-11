const admin = require("firebase-admin");

// variable for production/development mode
const serviceAccount =
  process.env.NODE_ENV === "production"
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : require("../firebaseSA.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;
db.settings({ ignoreUndefinedProperties: true });
const Timestamp = admin.firestore.Timestamp;

// Export the initialized admin components
module.exports = {
  auth,
  db,
  FieldValue,
  Timestamp,
};
