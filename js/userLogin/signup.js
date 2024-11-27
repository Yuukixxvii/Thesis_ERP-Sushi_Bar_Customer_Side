import { showModal } from "../showModal.js";

function customerSignup() {
  const firstName = document.getElementById("firstName").value;
  const lastName = document.getElementById("lastName").value;
  const phoneNumber = document.getElementById("phoneNumber").value;
  const address = document.getElementById("address").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const passwordConfirmation = document.getElementById("confirmPassword").value;

  if (password !== passwordConfirmation) {
    showModal("Password did not match! Please try again!", "error");
    return;
  }

  fetch("/createUser", {
    method: "POST",
    body: JSON.stringify({
      firstName,
      lastName,
      phoneNumber,
      address,
      email,
      password,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) {
        return response.json().then((error) => {
          throw new Error(error.message);
        });
      }
      return response.json();
    })
    .then((data) => {
      showModal(`${data.message}`, "success");
      window.location.href = "/";
    })
    .catch((error) => {
      showModal(`Error! ${error.message}`, "error");
    });
}

export { customerSignup };
