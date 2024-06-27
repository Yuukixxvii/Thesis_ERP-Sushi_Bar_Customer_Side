import { submitForm } from './submitForm.js'

document.addEventListener("DOMContentLoaded", function() {
    
    // Initialize the map and set its view to the Philippines
    var map = L.map('map').setView([13.41, 122.56], 6);

    // Add the OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    var mcdoLocations = [
        { name: 'Las Piñas Branch', lat: 14.434202, lon: 121.015024 },
        { name: 'Dasmariñas, Cavite Branch', lat: 14.294306, lon: 120.9524902 },
        { name: 'Imus, Cavite Branch', lat: 14.424580, lon: 120.943271 },
        { name: 'Tagaytay, Cavite Branch', lat: 14.096481, lon: 120.933636 },
        { name: 'Calamba, Laguna Branch', lat: 14.187955, lon: 121.125181 },
        { name: 'Santa Rosa, Laguna Branch', lat: 14.315928, lon: 121.111163 },
        { name: 'Muntinlupa / San Pedro Laguna Branch', lat: 14.369988, lon: 121.050251 },
        { name: 'Angeles, Pampanga Branch', lat: 15.142596, lon: 120.587447 },
        { name: 'Mandaluyong Branch', lat: 14.579549, lon: 121.031335 },
        { name: 'Pasig Branch', lat: 14.617314, lon: 121.092341 },
        { name: 'Pasay Branch', lat: 14.537752, lon: 121.001379 },
        { name: 'Valenzuela Branch', lat: 14.699949, lon: 120.984204 },
        { name: 'Quezon City Branch', lat: 14.631299, lon: 121.047276 }
    ];

    mcdoLocations.forEach(function(branch) {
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
    }

    // Geocoding function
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

                var distances = calculateDistances(userLat, userLon, mcdoLocations);
                userLocation.bindPopup(showNearestBranches(distances)).openPopup();
                setNearestBranch(distances);

                // Reverse geocode to set the pinAddress input
                reverseGeocode(userLat, userLon, function(data) {
                    document.getElementById('pinAddress').value = data.display_name;
                });
            }, function(error) {
                alert('Geolocation failed: ' + error.message);
            });
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    });

    // Event listener for the pinAddress input
    document.getElementById('city').addEventListener('change', function() {
        var pinAddress = this.value;
        geocodeAddress(pinAddress, function(result) {
            var lat = result.lat;
            var lon = result.lon;
            map.setView([lat, lon], 13);
            var pinnedLocation = L.marker([lat, lon]).addTo(map)
                .bindPopup('Pinned location')
                .openPopup();

            var distances = calculateDistances(lat, lon, mcdoLocations);
            pinnedLocation.bindPopup(showNearestBranches(distances)).openPopup();
            setNearestBranch(distances);
        });
    });

    // Add a click event listener to the map
    map.on('click', function(e) {
        var userLat = e.latlng.lat;
        var userLon = e.latlng.lng;
        var userLocation = L.marker([userLat, userLon]).addTo(map)
            .bindPopup('Pinned location')
            .openPopup();

        var distances = calculateDistances(userLat, userLon, mcdoLocations);
        userLocation.bindPopup(showNearestBranches(distances)).openPopup();
        setNearestBranch(distances);

        // Reverse geocode to set the pinAddress input
        reverseGeocode(userLat, userLon, function(data) {
            document.getElementById('pinAddress').value = data.display_name;
        });
    });
    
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

document.addEventListener("DOMContentLoaded", function() {
    const storedTotal = localStorage.getItem('cartTotal');


    const convertedItems = JSON.parse(localStorage.getItem("cartItems"));
    let totalAmountOfOrder = 0;
    convertedItems.forEach(item => {
        totalAmountOfOrder += item.price * item.quantity;
    });


    let deliveryFee = localStorage.getItem('deliveryFee');

    if (!deliveryFee) {
        deliveryFee = 0;
    }

    function calculateDeliveryFee() {
        let addressInput = document.getElementById('pinAddress').value.toLowerCase();

        const deliveryFeeRules = {
            'metro manila': 100,
            'cavite': 150,
            'other provinces': 200
        };

        deliveryFee = 100;

        Object.keys(deliveryFeeRules).forEach(rule => {
            if (addressInput.includes(rule)) {
                deliveryFee = deliveryFeeRules[rule];
            }
        });

        localStorage.setItem('deliveryFee', deliveryFee);

        document.getElementById('delivery-fee').textContent = `₱${deliveryFee}`;

        return deliveryFee;
    }

    document.getElementById('pinAddress').addEventListener('input', function() {
        calculateDeliveryFee();
        updateTotal();
    });

    function updateTotal() {
        let subtotal = parseFloat(totalAmountOfOrder);
        let total = subtotal + parseFloat(deliveryFee);
        document.getElementById('subtotal').textContent = `₱${total.toFixed(2)}`;
        document.getElementById('delivery-fee').textContent = `₱${deliveryFee}`;
        document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
    }

    calculateDeliveryFee();
    updateTotal();
    submitForm();
});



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