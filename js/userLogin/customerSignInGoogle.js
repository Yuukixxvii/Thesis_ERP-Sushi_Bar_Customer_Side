import { fetchRequestComponent } from "../fetchRequestComponent.js";
import { showModal } from "../showModal.js";

const customerSignInGoogle = async (googleDetailsObject) => {
  try {
    const response = await fetchRequestComponent(
      googleDetailsObject,
      "POST",
      "/googleSignInCustomer",
      googleDetailsObject.user
    );

    showModal(`${response.message}`, "success");
  } catch (error) {
    console.error("Error!", error.message);
    showModal(`Error! ${error.message}`, "error");
  }
};

export { customerSignInGoogle };
