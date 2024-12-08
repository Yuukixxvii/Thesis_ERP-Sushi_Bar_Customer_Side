import { newAddressLoadData } from "./newAddressLoadData.js";

export const newAddressClickEventsInitialize = () => {
  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathesNewAddress"
  );

  const comboBoxInput = comboBox.querySelector("[data-hs-combo-box-input]");
  const comboBoxOutput = comboBox.querySelector("[data-hs-combo-box-output]");
  const comboBoxToggle = comboBox.querySelector("[data-hs-combo-box-toggle]");

  // Open and close the combobox dropdown on input click
  comboBoxInput.addEventListener("click", () => {
    const isExpanded = comboBoxInput.getAttribute("aria-expanded") === "true";
    comboBoxInput.setAttribute("aria-expanded", !isExpanded);
    comboBoxOutput.style.display = isExpanded ? "none" : "block";
  });

  // Close the dropdown if clicked outside
  document.addEventListener("click", (event) => {
    if (!comboBox.contains(event.target)) {
      comboBoxOutput.style.display = "none";
      comboBoxInput.setAttribute("aria-expanded", "false");
    }
  });

  comboBoxToggle.addEventListener("click", () => {
    const isExpanded = comboBoxInput.getAttribute("aria-expanded") === "true";
    comboBoxInput.setAttribute("aria-expanded", !isExpanded);
    comboBoxOutput.style.display = isExpanded ? "none" : "block";
  });

  // Attach this to the input event to handle search

  comboBoxInput.addEventListener("input", () => {
    const searchTerm = comboBoxInput.value.trim();

    if (searchTerm.length > 2) {
      newAddressLoadData(searchTerm);
    }
  });
};
