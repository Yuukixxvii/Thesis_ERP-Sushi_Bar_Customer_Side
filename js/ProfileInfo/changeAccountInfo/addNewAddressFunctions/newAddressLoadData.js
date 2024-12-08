import { newAddressAttachItemClickEvents } from "./newAddressAttachItemClickEvents.js";

export const newAddressLoadData = async (searchTerm) => {
  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathesNewAddress"
  );
  const comboBoxOutput = comboBox.querySelector("[data-hs-combo-box-output]");

  try {
    const response = await fetch(
      `/getListOfAddresses?input=${encodeURIComponent(searchTerm)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const predictions = await response.json();

    // Clear previous results
    comboBoxOutput.innerHTML = "";

    if (predictions.length === 0) {
      document.getElementById("no-results-message").classList.remove("hidden");
    } else {
      document.getElementById("no-results-message").classList.add("hidden");

      // Populate the combo box with address predictions
      predictions.forEach((prediction) => {
        const itemTemplate = `
          <div 
            class="cursor-pointer py-2 px-4 w-full text-sm text-gray-800 hover:bg-gray-100 rounded-lg focus:outline-none focus:bg-gray-100" 
            data-hs-combo-box-output-item 
            data-place-id="${prediction.place_id}"
            data-value="${prediction.description}"
          >
            ${prediction.description}
          </div>
        `;

        comboBoxOutput.insertAdjacentHTML("beforeend", itemTemplate);
      });

      newAddressAttachItemClickEvents();
    }
  } catch (error) {
    console.error("Error loading address data:", error);
    const noResultsMessage = document.getElementById("no-results-message");
    noResultsMessage.textContent = "Failed to load data.";
    noResultsMessage.classList.remove("hidden");
  }
};
