function submitForm() {
    const form = document.querySelector("form");
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        
        // Form fields
        const firstName = document.getElementById("firstName").value;
        const lastName = document.getElementById("lastName").value;
        const email = document.getElementById("email").value;
        const phoneNumber = document.getElementById("phoneNumber").value;
        const fullAddress = document.getElementById("fullAddress").value;
        const pinAddress = document.getElementById("pinAddress").value;
        const date = document.getElementById("date-picker").value;
        const timeValue = document.getElementById("time").value;

        const time = formatTimeTo12Hour(timeValue);

        // checkbox
        const pickupCheckbox = document.getElementById("pickupCheckbox");
        const deliveryCheckbox = document.getElementById("deliveryCheckbox");
        const useOtherAddressCheckbox = document.getElementById("useOtherAddress");

        let selectedOption = "";

        if (pickupCheckbox.checked) {
            selectedOption = pickupCheckbox.value;
        } else if (deliveryCheckbox.checked) {
            selectedOption = deliveryCheckbox.value;
        }

        // selected branch
        const selectBranch = document.getElementById('branch');
        const selectedBranch = selectBranch.value;

        // Get the voucher discount from localStorage
        let voucherDiscount = parseFloat(localStorage.getItem("voucherDiscount")) || 0;
        let isPercentageDiscount = localStorage.getItem('isPercentageDiscount') === 'true';
        let cartTotal = parseFloat(localStorage.getItem('cartTotal')) || 0;
        
        if (isPercentageDiscount) {
            voucherDiscount = cartTotal * voucherDiscount;
        }
        voucherDiscount *= 100; //convert to centavos

        // GET THE CART ITEMS FROM LOCAL STORAGE
        const deliveryFee = localStorage.getItem("deliveryFee");
        // Full total of order

        // get the cart items (json format)
        const cartItemsJSON = localStorage.getItem("cartItems");
        // Convert to an object
        const cartItemsConverted = JSON.parse(cartItemsJSON);

        cartItemsConverted.forEach((item) => {
            // Change the price to be converted as peso since the default value in paymongo is centavos.
            item.price *= 100;
        });

        // Logic to handle other address
        let addressToUse = fullAddress;
        if (useOtherAddressCheckbox.checked) {
            const streetAddress = document.getElementById("streetAddress").value;
            const barangay = document.getElementById("barangay").value;
            const city = document.getElementById("city").value;
            const province = document.getElementById("province").value;

            const otherAddress = {
                streetAddress,
                barangay,
                city,
                province
            };
            addressToUse = `${otherAddress.streetAddress}, ${otherAddress.barangay}, ${otherAddress.city}, ${otherAddress.province}`;
        }

        fetch("/createCheckoutSession", {
            method: "POST",
            body: JSON.stringify({
                // Pass over the values
                firstName,
                lastName,
                email,
                phoneNumber,
                deliveryFee,
                cartItemsConverted,
                voucherDiscount,  // Include the voucher discount
                fullAddress: addressToUse,
                time,
                selectedBranch,
                selectedOption,
                date
            }),
            headers: {
                "Content-Type": "application/json",
            }
        })
        .then(response => response.json())
        .then((response) => {
            // Save to local storage
            localStorage.setItem('paymentIntentID', response.paymentIntentID);
            localStorage.setItem('fullAddress', addressToUse);
            localStorage.setItem('branch', selectedBranch);
            localStorage.setItem('wantedTime', time);
            localStorage.setItem('wantedDate', date);
            localStorage.setItem('orderType', selectedOption);
            localStorage.setItem('referenceNumber', response.referenceNumber);
            localStorage.setItem('phoneNumber', phoneNumber);

            window.location.href = response.checkout_url;
        })
        .catch((error) => {
            console.log(error);
        });
    });
}

function formatTimeTo12Hour(timeValue) {
    const [hours, minutes] = timeValue.split(':');
    const period = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    return `${formattedHours}:${minutes} ${period}`;
}

export { submitForm, formatTimeTo12Hour };
