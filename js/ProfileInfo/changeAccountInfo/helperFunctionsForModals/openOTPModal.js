const openOTPModal = async (verificationId, user) => {
  try {
    // Get the modal element by its ID
    const modal = document.getElementById("my_modal_1");

    if (!modal) {
      console.error("Modal element not found!");
      return;
    }

    // Use the `showModal` method to display the modal
    modal.showModal();

    // Attach a submit listener for the OTP form inside the modal
    const otpInput = document.getElementById("verificationCode");
    const closeButton = modal.querySelector("button"); // Assumes one button for simplicity

    closeButton.addEventListener("click", async () => {
      const verificationCode = otpInput.value;

      if (!verificationCode) {
        alert("Please enter the OTP code.");
        return;
      }

      try {
        // Call the OTP submission logic here
        const credential = firebase.auth.PhoneAuthProvider.credential(
          verificationId,
          verificationCode
        );

        await reauthenticateWithCredential(user, credential);
        await updatePhoneNumber(user, credential);

        alert("Phone number updated successfully!");
        modal.close(); // Close the modal after success
      } catch (error) {
        console.error("Error updating phone number:", error.message);
        alert("Error updating phone number: " + error.message);
      }
    });
  } catch (error) {
    console.error("Error in openOTPModal:", error.message);
  }
};

export { openOTPModal };
