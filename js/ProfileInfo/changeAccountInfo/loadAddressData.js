import { attachItemClickEvents } from "./attachItemClickEvents.js";

export const loadAddressData = async (searchTerm) => {
  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathes"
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
      document
        .getElementById("change-address-no-results-message")
        .classList.remove("hidden");
    } else {
      document
        .getElementById("change-address-no-results-message")
        .classList.add("hidden");

      console.log(predictions);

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

      attachItemClickEvents();
    }
  } catch (error) {
    console.error("Error loading address data:", error);
    const noResultsMessage = document.getElementById(
      "change-address-no-results-message"
    );
    noResultsMessage.classList.remove("hidden");
    noResultsMessage.textContent = "Failed to load data.";
  }
};
