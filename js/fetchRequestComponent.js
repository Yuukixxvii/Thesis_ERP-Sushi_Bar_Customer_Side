const fetchRequestComponent = async (data, method, endpoint, user) => {
  const response = await fetch(endpoint, {
    method: method,
    headers: {
      "Content-Type": "application/json",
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
