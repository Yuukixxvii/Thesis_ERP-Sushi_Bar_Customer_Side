const existingAddressHTMLString = (listOfAddress) => {
  console.log(listOfAddress);

  const options = listOfAddress
    .map(
      (address, index) =>
        `<option
          value="${index}"
          data-street="${address.streetAddress}"
          data-pinAddress="${address.pinAddress}"
          data-region="${address.region}"
          data-city="${address.city}"
          data-barangay="${address.barangay}"
          data-lat="${address.coordinates.lat}"
          data-lng="${address.coordinates.lng}"
        >
          ${address.pinAddress}
        </option>`
    )
    .join("");

  const htmlString = `
    <div>
      <label for="listOfAddress" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Select an Address</label>
      <select id="listOfAddress" class="bg-gray-50 border border-gray-300 text-gray-900 mb-6 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 w-full">
      <option
        disabled selected hidden
        >
        List of Address
        </option>
        ${options}
      </select>
    </div>

    <div>
      <label for="region" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Region</label>
      <input type="text" id="region" disabled readonly class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Province Name" required />
    </div>

    <div>
      <label for="townCity" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Town / City</label>
      <input type="text" id="townCity" disabled readonly class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="City Name" required />
    </div>

    <div>
      <label for="barangay" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Barangay</label>
      <input type="text" id="barangay" disabled readonly class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Barangay Name" required />
    </div>

    <div>
      <label for="streetAddress" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Street Address</label>
      <input type="text" id="streetAddress" disabled readonly class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Blk, Lot, Phase, Subdivision" required />
    </div>

  `;

  return htmlString;
};

export { existingAddressHTMLString };
