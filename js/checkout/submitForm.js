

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
        const time = document.getElementById("time").value;


        // selected branch
        const selectBranch = document.getElementById('branch');
        const selectedBranch = selectBranch.value;
        console.log(selectedBranch);

        // Get the voucher discount from localStorage
         let voucherDiscount = parseFloat(localStorage.getItem("voucherDiscount")) || 0;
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


        fetch("/createCheckoutSession", {
            method: "POST",
            body: JSON.stringify({
                // Pass over the values
                firstName,
                lastName,
                email,
                phoneNumber,
                fullAddress,
                pinAddress,
                selectedBranch,
                deliveryFee,
                cartItemsConverted,
                time,
                date,
                voucherDiscount  // Include the voucher discount
            }),
            headers: {
                "Content-Type": "application/json",
            }
        })
        .then(response => response.json())
        .then((response) => {
            localStorage.setItem('paymentIntentID', response.paymentIntentID);
            window.location.href = response.checkout_url;
        })
        .catch((error) => {
            console.log(error);
        })



    });
}

export { submitForm };
