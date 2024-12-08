export const newAddressAttachItemClickEvents = () => {
  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathesNewAddress"
  );

  const comboBoxItems = comboBox.querySelectorAll(
    "[data-hs-combo-box-output-item]"
  );

  const comboBoxInput = comboBox.querySelector("[data-hs-combo-box-input]");

  comboBoxItems.forEach((item) => {
    item.addEventListener("click", async (event) => {
      const placeId = item.getAttribute("data-place-id");
      const selectedValue = item.getAttribute("data-value");

      // Set the value of the input
      comboBoxInput.value = selectedValue;

      try {
        const response = await fetch(`/getAddressLatLng?placeId=${placeId}`);
        const locationData = await response.json();

        comboBoxInput.setAttribute("data-lat", locationData.lat);
        comboBoxInput.setAttribute("data-lng", locationData.lng);

        console.log("Location data (lat, lng):", locationData);
      } catch (error) {
        console.error("Error fetching location data:", error);
      }
    });
  });
};
