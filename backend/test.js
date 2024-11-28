import { auth } from "./firebaseAdmin.js";
// use this function for testing things.
const helperFunction = async () => {
  try {
    await auth.updateUser("uid", {
      phoneNumber: "+639984712843",
    });
    console.log("updated phone number!");
  } catch (error) {
    console.error("Error!", error.message);
  }
};

helperFunction();
