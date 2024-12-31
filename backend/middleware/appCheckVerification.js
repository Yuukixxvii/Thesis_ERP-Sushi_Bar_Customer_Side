const admin = require("firebase-admin");

const appCheckVerification = async (req, res, next) => {
  const appCheckToken = req.header("X-Firebase-AppCheck");

  if (!appCheckToken) {
    console.error("No app check token");
    return res.status(401).send("No app check token. Denied.");
  }

  try {
    const appCheckClaims = await admin.appCheck().verifyToken(appCheckToken);
    // console.log("Verified App Check Claims:", appCheckClaims);
    // If verifyToken() succeeds, continue with the next middleware
    // function in the stack.
    return next();
  } catch (err) {
    console.error("App Check Verification Error:", err.code, err.message);
    return res.status(500).send(err.message);
  }
};

module.exports = {
  appCheckVerification,
};
