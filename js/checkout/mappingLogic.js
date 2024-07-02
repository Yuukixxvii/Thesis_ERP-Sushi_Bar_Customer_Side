import { submitForm } from './submitForm.js';
import { submitFormCOD } from './submitFormCOD.js'

import { isCustomerLoggedIn, isCustomerLoggedOut } from '../userLogin/checkIfLoggedIn.js';
import { generateBranchList } from './generateBranch.js'
import { collection, query, onSnapshot, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";



let grynWasabiSushiBarLocations = [];

const readQuery = query(collection(db, 'branch'));
onSnapshot(readQuery, (querySnapshot) => {
    grynWasabiSushiBarLocations = []; // Clear the array to avoid duplication
    querySnapshot.forEach((doc) => {
        const branchData = doc.data();
        grynWasabiSushiBarLocations.push({
            name: `${branchData.municipality} Branch`,
            lat: branchData.latitude,
            lon: branchData.longitude
        });
    });
});
var map = L.map('map').setView([13.41, 122.56], 6);
const checkoutBtnCOD = document.getElementById("checkoutBtnCOD");
const checkoutBtn = document.getElementById("checkoutBtn");
const codCheckBox = document.getElementById("codCheckBox");

document.addEventListener('DOMContentLoaded', function() {
    // Check if the customer is logged in
    isCustomerLoggedIn();
    generateBranchList();

    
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
                    // ADDED LOGIC FOR COD TRANSACTION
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
    const codContainer = document.getElementById("codContainer");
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
    
        // Update cart total in localStorage
        localStorage.setItem("cartTotal", total);
    }
    

    pickupCheckbox.addEventListener('change', function() {
        if (pickupCheckbox.checked) {
            deliveryCheckbox.checked = false;
            codContainer.classList.add("hidden");
            pickupFields.classList.remove('hidden');
            if(!checkoutBtnCOD.classList.contains("hidden")) {
                checkoutBtnCOD.classList.add("hidden");
                checkoutBtn.classList.remove("hidden");
            }

            resetDeliveryFee();
        }
        updateTotal();
    });

    deliveryCheckbox.addEventListener('change', function() {
        if (deliveryCheckbox.checked) {
            pickupCheckbox.checked = false;
            // pickupFields.classList.add('hidden');
            pickupFields.classList.remove('hidden');
            codContainer.classList.remove("hidden");


            if(codCheckBox.checked) {
                if(checkoutBtnCOD.classList.contains("hidden")) {
                    checkoutBtnCOD.classList.remove("hidden");
                checkoutBtn.classList.add("hidden");
                }
            }

            // Call calculateDeliveryFee with user's location
            navigator.geolocation.getCurrentPosition(function(position) {
                var userLat = position.coords.latitude;
                var userLon = position.coords.longitude;
                calculateDeliveryFee(userLat, userLon);
                updateTotal();
            }, function(error) {
                alert('Geolocation failed: ' + error.message);
            });

            submitForm();

        } else {
            codContainer.classList.add("hidden");
            updateTotal();
        }
    });

    document.getElementById('branch').addEventListener('change', function() {

        resetDeliveryFee();
        updateTotal();
    });

    // Initially calculate and update the total
    updateTotal();

    // Voucher code application logic
 // Voucher code application logic
 document.getElementById('voucher-form').addEventListener('submit', function(event) {
    event.preventDefault();
    let voucherCode = document.getElementById('voucher').value.trim();

    // Check if voucher is already applied
    if (localStorage.getItem('voucherApplied') === 'true') {
        alert('Voucher already applied. Only one voucher is allowed per payment.');
        document.getElementById('voucher').value = ''; // Reset the input field
        return;
    }

    // Example voucher logic
    if (voucherCode === 'SAVE100') {
        voucherDiscount = 100; // Set voucher discount amount to ₱100
        isPercentageDiscount = false;
        voucherApplied = true;
        localStorage.setItem('voucherApplied', 'true'); // Store voucher status in localStorage
        localStorage.setItem('voucherDiscount', voucherDiscount); // Store voucher discount in localStorage
    } else if (voucherCode === 'SAVE20PERCENT') {
        voucherDiscount = 0; // Reset voucher discount
        isPercentageDiscount = true; // Set flag for percentage discount
        voucherApplied = true;
        localStorage.setItem('voucherApplied', 'true'); // Store voucher status in localStorage
        // Calculate percentage discount and store in localStorage
        const storedTotal = parseFloat(localStorage.getItem('cartTotal')) || 0;
        voucherDiscount = storedTotal * 0.20;
        localStorage.setItem('voucherDiscount', voucherDiscount);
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

        resetDeliveryFee();
        updateTotal();
    });
});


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

    codCheckBox.addEventListener("change", () => {
        if(codCheckBox.checked) {
            checkoutBtn.classList.add("hidden");
            checkoutBtnCOD.classList.remove("hidden");

            submitFormCOD();
        }
        else {
            checkoutBtnCOD.classList.add("hidden");
            checkoutBtn.classList.remove("hidden");

            submitForm();

        }
    })

});

export { grynWasabiSushiBarLocations, map };
