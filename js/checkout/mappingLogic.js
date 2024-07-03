import { submitForm } from './submitForm.js';
import { submitFormCOD } from './submitFormCOD.js';
import { isCustomerLoggedIn, isCustomerLoggedOut } from '../userLogin/checkIfLoggedIn.js';
import { generateBranchList } from './generateBranch.js';
import { collection, query, onSnapshot, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";

let grynWasabiSushiBarLocations = [];

// Fetch branch locations from Firestore
const readQuery = query(collection(db, 'branch'));
onSnapshot(readQuery, (querySnapshot) => {
    grynWasabiSushiBarLocations = [];
    querySnapshot.forEach((doc) => {
        const branchData = doc.data();
        grynWasabiSushiBarLocations.push({
            name: `${branchData.municipality} Branch`,
            lat: branchData.latitude,
            lon: branchData.longitude
        });
    });
});

const map = L.map('map').setView([13.41, 122.56], 6);
let voucherDiscount = 0; 

document.addEventListener('DOMContentLoaded', function() {
    let isPercentageDiscount = false; 
    let voucherApplied = false; 
    // Check if the customer is logged in
    isCustomerLoggedIn();
    generateBranchList();

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    grynWasabiSushiBarLocations.forEach(function(branch) {
        L.marker([branch.lat, branch.lon]).addTo(map)
            .bindPopup(branch.name);
    });

    const pickupCheckbox = document.getElementById('pickupCheckbox');
    const deliveryCheckbox = document.getElementById('deliveryCheckbox');
    const codCheckBox = document.getElementById('codCheckBox');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const checkoutBtnCOD = document.getElementById('checkoutBtnCOD');

    function updateTotal() {
        const storedTotal = parseFloat(localStorage.getItem('cartTotal')) || 0;
        let deliveryFee = parseFloat(localStorage.getItem('deliveryFee')) || 0;
        let voucherDiscount = parseFloat(localStorage.getItem('voucherDiscount')) || 0;
        let total = storedTotal + (pickupCheckbox.checked ? 0 : deliveryFee) - voucherDiscount;
        
        document.getElementById('subtotal').textContent = `₱${storedTotal.toFixed(2)}`;
        document.getElementById('delivery-fee').textContent = `₱${deliveryFee.toFixed(2)}`;
        document.getElementById('total').textContent = `₱${total.toFixed(2)}`;
        
        if (voucherDiscount > 0) {
            document.getElementById('voucherFeeRow').classList.remove('hidden');
            document.getElementById('voucher-code').textContent = `-₱${voucherDiscount.toFixed(2)}`;
        } else {
            document.getElementById('voucherFeeRow').classList.add('hidden');
        }
    }

    pickupCheckbox.addEventListener('change', function() {
        if (pickupCheckbox.checked) {
            deliveryCheckbox.checked = false;
            document.getElementById('codContainer').classList.add('hidden');
            checkoutBtnCOD.classList.add('hidden');
            checkoutBtn.classList.remove('hidden');
        }
        updateTotal();
    });

    deliveryCheckbox.addEventListener('change', function() {
        if (deliveryCheckbox.checked) {
            pickupCheckbox.checked = false;
            document.getElementById('codContainer').classList.remove('hidden');
            if (codCheckBox.checked) {
                checkoutBtnCOD.classList.remove('hidden');
                checkoutBtn.classList.add('hidden');
            } else {
                checkoutBtnCOD.classList.add('hidden');
                checkoutBtn.classList.remove('hidden');
            }
        } else {
            document.getElementById('codContainer').classList.add('hidden');
            checkoutBtnCOD.classList.add('hidden');
            checkoutBtn.classList.remove('hidden');
        }
        updateTotal();
    });

    codCheckBox.addEventListener('change', function() {
        if (codCheckBox.checked) {
            checkoutBtnCOD.classList.remove('hidden');
            checkoutBtn.classList.add('hidden');
        } else {
            checkoutBtnCOD.classList.add('hidden');
            checkoutBtn.classList.remove('hidden');
        }
    });

    checkoutBtn.addEventListener('click', function() {
        if (deliveryCheckbox.checked) {
            submitForm();
        } else if (pickupCheckbox.checked) {
            submitForm();
        }
    });

    checkoutBtnCOD.addEventListener('click', function() {
        if (deliveryCheckbox.checked && codCheckBox.checked) {
            submitFormCOD();
        }
    });

    document.getElementById('branch').addEventListener('change', function() {
        updateTotal();
    });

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
    

    updateTotal();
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
    });

});

export { grynWasabiSushiBarLocations, map };
