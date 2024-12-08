const customAddressHTMLString = () => {
  const htmlString = `
            <!-- Region Field -->
                              <div>
                                  <label for="region" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Region</label>
                                  <input type="text" id="region" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Province Name" required />
                              </div>

                               <!-- Town / City Field -->
                            <div>
                                <label for="townCity" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Town / City</label>
                                <input type="text" id="townCity" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="City Name" required />
                            </div>

                                  <!-- Barangay Field -->
                            <div>
                                <label for="barangay" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Barangay</label>
                                <input type="text" id="barangay" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Barangay Name" required />
                            </div>

                           <!-- Street Address -->
                            <div>
                                <label for="streetAddress" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Street Address</label>
                                <input type="text" id="streetAddress" class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Blk, Lot, Phase, Subdivision" required />
                            </div>
                            
                             <div>
                                <label for="pinAddress" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">Pin Address</label>
                                <div class="flex items-center">
                                    <input type="text" id="pinAddress" class="block w-full h-12 rounded-lg border border-gray-300 bg-gray-50 px-4 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-500" placeholder="Pin Your Location" required />
                                    <button id="pinLocationBtn" type="button" class="ml-2 h-12 px-4 bg-blue-500 text-white rounded-md focus:outline-none">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-6 w-6">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                                    </svg>
                                    </button>
                                </div>
                                </div>
    `;
  return htmlString;
};

export { customAddressHTMLString };
