const { auth } = require("../firebaseAdmin.js");

const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(403).send("Unauthorized!");
  }

  try {
    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.log(error);
    return res.status(403).send("Forbidden!", error.message);
  }
};

module.exports = {
  verifyToken,
};
