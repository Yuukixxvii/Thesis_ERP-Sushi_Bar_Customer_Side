const otpSmoothFocus = async () => {
  try {
    function focusNextInput(el, prevId, nextId) {
      if (el.value.length === 0) {
        // Move focus to the previous input field if empty
        if (prevId) {
          document.getElementById(prevId).focus();
        }
      } else if (el.value.length === 1) {
        // Move focus to the next input field if filled
        if (nextId) {
          document.getElementById(nextId).focus();
        }
      }
    }

    document
      .querySelectorAll("[data-focus-input-init]")
      .forEach(function (element) {
        // Smooth focus for manual input
        element.addEventListener("keyup", function () {
          const prevId = this.getAttribute("data-focus-input-prev");
          const nextId = this.getAttribute("data-focus-input-next");
          focusNextInput(this, prevId, nextId);
        });

        // Handle paste event
        element.addEventListener("paste", function (event) {
          event.preventDefault();
          const pasteData = (
            event.clipboardData || window.clipboardData
          ).getData("text");
          const digits = pasteData.replace(/\D/g, ""); // Extract only numeric characters

          if (digits.length === 6) {
            // Distribute digits into the fields
            const inputs = document.querySelectorAll("[data-focus-input-init]");
            inputs.forEach((input, index) => {
              input.value = digits[index] || "";
              const nextId = input.getAttribute("data-focus-input-next");
              if (digits[index] && nextId) {
                document.getElementById(nextId).focus();
              }
            });
          } else {
            console.warn("Invalid paste: OTP should be 6 digits.");
          }
        });
      });
  } catch (error) {
    console.error("Error in otpSmoothFocus!", error.message);
  }
};

export { otpSmoothFocus };
