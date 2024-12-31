import { appCheck } from "./firebaseconfig.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";

const fetchRequestComponent = async (data, method, endpoint, user) => {
  let appCheckTokenResponse;

  try {
    appCheckTokenResponse = await getToken(appCheck, /* forceRefresh= */ false);
  } catch (err) {
    // Handle any errors if the token was not retrieved.
    console.log(err);
    return;
  }

  const response = await fetch(endpoint, {
    method: method,
    headers: {
      "Content-Type": "application/json",
      "X-Firebase-AppCheck": appCheckTokenResponse.token,
      Authorization: `Bearer ${user.accessToken}`,
    },
    body: JSON.stringify({
      selectedItem: data,
    }),
  });
  if (!response.ok) {
    // If the response status is not ok (i.e., 2xx), throw an error
    const errorMessage = await response.text();
    throw new Error(errorMessage);
  }

  return response.json(); // Assuming the server sends back JSON data on success
};

export { fetchRequestComponent };
