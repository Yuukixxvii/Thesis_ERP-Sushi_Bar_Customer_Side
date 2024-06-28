import { submitForm } from './submitForm.js';
import { isCustomerLoggedIn, isCustomerLoggedOut } from '../userLogin/checkIfLoggedIn.js';


var grynWasabiSushiBarLocations = [
    { name: 'Las Piñas Branch', lat: 14.434202, lon: 121.015024 },
    { name: 'Dasmariñas, Cavite Branch', lat: 14.294306, lon: 120.9524902 },
    { name: 'Imus, Cavite Branch', lat: 14.424580, lon: 120.943271 },
    { name: 'Tagaytay, Cavite Branch', lat: 14.096481, lon: 120.933636 },
    { name: 'Calamba, Laguna Branch', lat: 14.187955, lon: 121.125181 },
    { name: 'Santa Rosa, Laguna Branch', lat: 14.315928, lon: 121.111163 },
    { name: 'Tunasan / San Pedro Laguna Branch', lat: 14.369988, lon: 121.050251 },
    { name: 'Angeles, Pampanga Branch', lat: 15.142596, lon: 120.587447 },
    { name: 'Mandaluyong Branch', lat: 14.579549, lon: 121.031335 },
    { name: 'Pasig Branch', lat: 14.617314, lon: 121.092341 },
    { name: 'Pasay / Makati Branch', lat: 14.537752, lon: 121.001379 },
    { name: 'Valenzuela Branch', lat: 14.699949, lon: 120.984204 },
    { name: 'Quezon City Branch', lat: 14.631299, lon: 121.047276 }
];
var map = L.map('map').setView([13.41, 122.56], 6);


document.addEventListener('DOMContentLoaded', function() {
    // Check if the customer is logged in
    isCustomerLoggedIn();
    submitForm();
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    // Initialize the map and set its view to the Philippines

    // Add the OpenStreetMap tiles

    grynWasabiSushiBarLocations.forEach(function(branch) {
        L.marker([branch.lat, branch.lon]).addTo(map)
            .bindPopup(branch.name);
    });

    function calculateDistances(userLat, userLon, branches) {
        var userLocation = L.latLng(userLat, userLon);
        var distances = branches.map(function(branch) {
            var branchLocation = L.latLng(branch.lat, branch.lon);
            var distance = userLocation.distanceTo(branchLocation) / 1000; // distance in km
            return {
                name: branch.name,
                distance: distance.toFixed(2)
            };
        });

        distances.sort(function(a, b) {
            return a.distance - b.distance;
        });

        console.log(distances);
        return distances;
    }

    function showNearestBranches(distances) {
        var message = 'Nearest Gryn Wasabi Sushi Bar\'s branches:<br>';
        var nearestBranches = distances.slice(0, 2); // Get the two nearest branches
        nearestBranches.forEach(function(branch) {
            message += branch.name + ': ' + branch.distance + ' km<br>';
        });
        return message;
    }

    function setNearestBranch(distances) {
        var nearestBranch = distances[0].name;
        var branchSelect = document.getElementById('branch');
        for (var i = 0; i < branchSelect.options.length; i++) {
            if (branchSelect.options[i].text.includes(nearestBranch)) {
                branchSelect.selectedIndex = i;
                break;
            }
        }

        // Hide delivery form and reset delivery fee
        resetDeliveryFee();
    }

    function geocodeAddress(pinAddress, callback) {
        var url = `https://nominatim.openstreetmap.org/search?format=json&q=${pinAddress}`;
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.length > 0) {
                    callback(data[0]);
                } else {
                    alert('Address not found');
                }
            })
            .catch(error => {
                console.error('Error:', error);
            });
    }

    function reverseGeocode(lat, lon, callback) {
        var url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`;
        fetch(url)
            .then(response => response.json())
            .then(data => {
                callback(data);
            })
            .catch(error => {
                console.error('Error:', error);
            });
    }

    // Function to reset delivery fee
    function resetDeliveryFee() {
        deliveryFee = 0;
        localStorage.setItem('deliveryFee', deliveryFee);
        document.getElementById('delivery-fee').textContent = `₱${deliveryFee}`;
    }

    // Function to handle manual location pinning
    document.getElementById('pinLocationBtn').addEventListener('click', function(event) {
        event.preventDefault();
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(function(position) {
                var userLat = position.coords.latitude;
                var userLon = position.coords.longitude;
                var userLocation = L.marker([userLat, userLon]).addTo(map)
                    .bindPopup('Pinned location')
                    .openPopup();

                map.setView([userLat, userLon], 13);

                var distances = calculateDistances(userLat, userLon, grynWasabiSushiBarLocations);
                userLocation.bindPopup(showNearestBranches(distances)).openPopup();
                setNearestBranch(distances);

                // Reverse geocode to set the address input
                reverseGeocode(userLat, userLon, function(data) {
                    document.getElementById('pinAddress').value = data.display_name;
                });

                if (deliveryCheckbox.checked) {
                    calculateDeliveryFee(userLat, userLon);
                    updateTotal();
                }
            }, function(error) {
                alert('Geolocation failed: ' + error.message);
            });
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    });

    // Event listener for the address input
    document.getElementById('city').addEventListener('change', function() {
        var pinAddress = this.value;
        geocodeAddress(pinAddress, function(result) {
            var lat = result.lat;
            var lon = result.lon;
            map.setView([lat, lon], 13);
            var pinnedLocation = L.marker([lat, lon]).addTo(map)
                .bindPopup('Pinned location')
                .openPopup();

            var distances = calculateDistances(lat, lon, grynWasabiSushiBarLocations);
            pinnedLocation.bindPopup(showNearestBranches(distances)).openPopup();
            setNearestBranch(distances);

            // Hide delivery form and reset delivery fee
            hideDeliveryForm();
        });
    });

    // Add a click event listener to the map
    let manualPinningEnabled = true; // Flag to enable/disable manual pinning
    map.on('click', function(e) {
        if (!manualPinningEnabled) return; // Prevent manual pinning if disabled

        var userLat = e.latlng.lat;
        var userLon = e.latlng.lng;
        var userLocation = L.marker([userLat, userLon]).addTo(map)
            .bindPopup('Pinned location')
            .openPopup();

        var distances = calculateDistances(userLat, userLon, grynWasabiSushiBarLocations);
        userLocation.bindPopup(showNearestBranches(distances)).openPopup();
        setNearestBranch(distances);

        // Reverse geocode to set the address input
        reverseGeocode(userLat, userLon, function(data) {
            document.getElementById('pinAddress').value = data.display_name;
        });

        if (deliveryCheckbox.checked) {
            calculateDeliveryFee(userLat, userLon);
            updateTotal();
        }
    });

    const storedTotal = parseFloat(localStorage.getItem('cartTotal')) || 0;
    let deliveryFee = 0; // Initialize delivery fee
    let voucherDiscount = 0; // Initialize voucher discount
    let isPercentageDiscount = false; // Flag to determine if the discount is percentage-based
    let voucherApplied = false; // Flag to check if a voucher has been applied

    const pickupCheckbox = document.getElementById('pickupCheckbox');
    const deliveryCheckbox = document.getElementById('deliveryCheckbox');
    const pickupFields = document.getElementById('pickupFields');
    const deliveryFeeRow = document.getElementById('deliveryFeeRow');
    const voucherFeeRow = document.getElementById('voucherFeeRow'); // Added for voucher display

    function calculateDeliveryFee(userLat, userLon) {
        const branchIndex = document.getElementById('branch').selectedIndex;
        const selectedBranch = grynWasabiSushiBarLocations[branchIndex];
        const branchLocation = L.latLng(selectedBranch.lat, selectedBranch.lon);

        // Calculate distance in kilometers
        const distance = L.latLng(userLat, userLon).distanceTo(branchLocation) / 1000;

        // Calculate delivery fee based on distance
        if (distance <= 10) {
            deliveryFee = 50; // Base fee
        } else {
            const extraDistance = distance - 10;
            const additionalFee = Math.ceil(extraDistance / 10) * 50;
            deliveryFee = 50 + additionalFee;
        }

        localStorage.setItem('deliveryFee', deliveryFee);
        document.getElementById('delivery-fee').textContent = `₱${deliveryFee}`;
    }

    function updateTotal() {
        let total = storedTotal + (pickupCheckbox.checked ? 0 : deliveryFee);

        if (isPercentageDiscount) {
            voucherDiscount = total * 0.20; // Apply 20% discount
        }

        total -= voucherDiscount;

        document.getElementById('subtotal').textContent = `₱${storedTotal.toFixed(2)}`;
        document.getElementById('total').textContent = `₱${total.toFixed(2)}`;

        // Display voucher row if voucher discount applied
        if (voucherDiscount > 0) {
            voucherFeeRow.classList.remove('hidden');
            document.getElementById('voucher-code').textContent = `-₱${voucherDiscount.toFixed(2)}`;
        } else {
            voucherFeeRow.classList.add('hidden');
        }
    }

    pickupCheckbox.addEventListener('change', function() {
        if (pickupCheckbox.checked) {
            deliveryCheckbox.checked = false;
            pickupFields.classList.remove('hidden');
            resetDeliveryFee();
        }
        updateTotal();
    });

    deliveryCheckbox.addEventListener('change', function() {
        if (deliveryCheckbox.checked) {
            pickupCheckbox.checked = false;
            // pickupFields.classList.add('hidden');
            pickupFields.classList.remove('hidden');

            // Call calculateDeliveryFee with user's location
            navigator.geolocation.getCurrentPosition(function(position) {
                var userLat = position.coords.latitude;
                var userLon = position.coords.longitude;
                calculateDeliveryFee(userLat, userLon);
                updateTotal();
            }, function(error) {
                alert('Geolocation failed: ' + error.message);
            });
        } else {
            hideDeliveryForm();
            updateTotal();
        }
    });

    document.getElementById('branch').addEventListener('change', function() {
        // Hide delivery form and reset delivery fee
        hideDeliveryForm();
        resetDeliveryFee();
        updateTotal();
    });

    // Initially calculate and update the total
    updateTotal();

    // Voucher code application logic
    document.getElementById('voucher-form').addEventListener('submit', function(event) {
        event.preventDefault();
        let voucherCode = document.getElementById('voucher').value.trim();

        if (voucherApplied) {
            alert('Only one voucher is allowed per payment.');
            document.getElementById('voucher').value = ''; // Reset the input field
            return;
        }

        // Example voucher logic
        if (voucherCode === 'SAVE100') {
            voucherDiscount = 100; // Set voucher discount amount to ₱100
            isPercentageDiscount = false;
            voucherApplied = true;
        } else if (voucherCode === 'SAVE20PERCENT') {
            voucherDiscount = 0; // Reset voucher discount
            isPercentageDiscount = true; // Set flag for percentage discount
            voucherApplied = true;
        } else {
            alert('Invalid voucher code. Please try again.');
            isPercentageDiscount = false;
            voucherDiscount = 0;
        }

        updateTotal(); // Update total with voucher discount applied
        document.getElementById('voucher').value = ''; // Reset the input field
    });

    // Event listener for the checkbox to use other address
    document.getElementById('useOtherAddress').addEventListener('change', function() {
        var otherAddressFields = document.getElementById('otherAddressFields');
        otherAddressFields.classList.toggle('hidden', !this.checked);

        var pinLocationBtn = document.getElementById('pinLocationBtn');
        var addressInput = document.getElementById('pinAddress');

        if (this.checked) {
            pinLocationBtn.disabled = true;
            addressInput.disabled = true;
            pinLocationBtn.classList.add('disabled');
            manualPinningEnabled = false; // Disable manual pinning
        } else {
            pinLocationBtn.disabled = false;
            addressInput.disabled = false;
            pinLocationBtn.classList.remove('disabled');
            manualPinningEnabled = true; // Enable manual pinning
        }

        // Hide delivery form and reset delivery fee
        hideDeliveryForm();
        resetDeliveryFee();
        updateTotal();
    });
});

// function setMinDate(inputId) {
//     const input = document.getElementById(inputId);
//     const today = new Date();
//     const yyyy = today.getFullYear();
//     const mm = String(today.getMonth() + 1).padStart(2, '0');
//     const dd = String(today.getDate()).padStart(2, '0');
//     const minDate = `${yyyy}-${mm}-${dd}`;
//     input.setAttribute('min', minDate);
// }

// setMinDate('pickupDate');
// setMinDate('deliveryDate');

// Function to validate time and show alert if time is outside allowed range
// function validateTime(inputId, minTime, maxTime) {
//     const input = document.getElementById(inputId);
//     input.addEventListener('input', function() {
//         const time = input.value;
//         if (time < minTime || time > maxTime) {
//             alert(`Please select a time between ${minTime} and ${maxTime}`);
//             input.value = '';
//         }
//     });
// }

// validateTime('pickupTime', '09:00', '17:00');
// validateTime('deliveryTime', '09:00', '17:00');

// Function to restrict past dates and times
function restrictPastDatesAndTimes() {
    const datePickers = document.querySelectorAll('input[type="date"]');
    const timePickers = document.querySelectorAll('input[type="time"]');

    datePickers.forEach(datePicker => {
        datePicker.addEventListener('input', function() {
            const selectedDate = new Date(this.value);
            const today = new Date();
            if (selectedDate < today.setHours(0, 0, 0, 0)) {
                alert('Past dates cannot be selected.');
                this.value = '';
            }
        });
    });

    timePickers.forEach(timePicker => {
        timePicker.addEventListener('input', function() {
            const selectedTime = this.value;
            if (selectedTime < '09:00' || selectedTime > '17:00') {
                alert('Time must be between 9:00 AM and 5:00 PM.');
                this.value = '';
            }
        });
    });
}

restrictPastDatesAndTimes();

window.addEventListener('scroll', function() {
    var scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
    var viewportHeight = window.innerHeight;
    var threshold = viewportHeight / 15;
    if (scrollPosition > threshold) {
        document.getElementById('footer').style.display = 'block';
    } else {
        document.getElementById('footer').style.display = 'none';
    }
});

document.addEventListener("DOMContentLoaded", function() {
    // Event listener for the checkbox
    const useOtherAddressCheckbox = document.getElementById('useOtherAddress');
    const otherAddressFields = document.getElementById('otherAddressFields');
    
    useOtherAddressCheckbox.addEventListener('change', () => {
        if (useOtherAddressCheckbox.checked) {
            otherAddressFields.classList.remove('hidden');
            otherAddressFields.querySelectorAll('input').forEach(input => {
                input.setAttribute('required', 'required');
            });
        } else {
            otherAddressFields.classList.add('hidden');
            otherAddressFields.querySelectorAll('input').forEach(input => {
                input.removeAttribute('required');
            });
        }
    });
});

export { grynWasabiSushiBarLocations, map };
