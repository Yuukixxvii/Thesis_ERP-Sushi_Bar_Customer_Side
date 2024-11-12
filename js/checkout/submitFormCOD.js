import { formatTimeTo12Hour } from "./submitForm.js";

function submitFormCOD() {
  const form = document.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // Full total of order
    const totalAmount = parseFloat(localStorage.getItem("cartTotal"));

    const cartTotal = parseFloat(localStorage.getItem("cartTotal")); // Get cart total or default to 0
    // const voucherDiscount = parseFloat(localStorage.getItem("voucherDiscount")); // Parse voucherDiscount if it exists

    // Apply discount only if voucherDiscount exists, otherwise keep cartTotal as is

    if (totalAmount <= 0) {
      alert("You can't checkout if you did not add anything to the cart!");
      return;
    }

    if (totalAmount >= 999999) {
      alert("Order amount exceeded, enter a valid amount");
      return;
    }

    // Form fields
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("email").value;
    const phoneNumber = document.getElementById("phoneNumber").value;
    // Combining separate address fields into one full address
    const streetAddress = document.getElementById("streetAddress").value;
    const barangay = document.getElementById("barangay").value;
    const townCity = document.getElementById("townCity").value;
    const province = document.getElementById("province").value;
    const zipCode = document.getElementById("zipCode").value;
    // Concatenate to form the full address
    const fullAddress = `${streetAddress}, ${barangay}, ${townCity}, ${province}, ${zipCode}`;
    // Other form fields
    const pinAddress = document.getElementById("pinAddress").value;
    const date = document.getElementById("date-picker").value;
    const timeValue = document.getElementById("time").value;
    const landmark = document.getElementById("landmark").value;

    const time = formatTimeTo12Hour(timeValue);

    // checkbox
    const deliveryCheckbox = document.getElementById("deliveryCheckbox");
    let selectedOption = "";

    if (deliveryCheckbox.checked) {
      selectedOption = deliveryCheckbox.value;
    }

    let addressToUse = fullAddress;
    
    // selected branch
    const selectBranch = document.getElementById("branch");
    const selectedBranch = selectBranch.value;

    // Get the voucher discount from localStorage
    let voucherDiscount =
      parseFloat(localStorage.getItem("voucherDiscount")) || 0;

    // GET THE CART ITEMS FROM LOCAL STORAGE
    const deliveryFee = parseFloat(localStorage.getItem("deliveryFee")) || 0;
    console.log(voucherDiscount);

    // get the cart items (json format)
    const cartItemsJSON = localStorage.getItem("cartItems");

    // Convert to an object
    const cartItemsConverted = JSON.parse(cartItemsJSON);

    fetch("/processCOD", {
      method: "POST",
      body: JSON.stringify({
        // Pass over the values
        firstName,
        lastName,
        email,
        phoneNumber,
        deliveryFee,
        cartItemsConverted,
        voucherDiscount, // Include the voucher discount
        fullAddress: addressToUse,
        pinAddress,
        time,
        selectedBranch,
        selectedOption,
        date,
        totalAmount,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        // set to local storage
        localStorage.setItem("name", data.name);
        localStorage.setItem("billingEmail", email);
        localStorage.setItem("phoneNumber", phoneNumber);
        localStorage.setItem("paymentMethod", data.paymentMethod);
        localStorage.setItem("paymentStatus", data.paymentStatus);
        localStorage.setItem("paidAtDate", data.paidAtDate);
        localStorage.setItem("codTransaction", true);
        // newly added
        localStorage.setItem("fullAddress", addressToUse);
        localStorage.setItem("branch", selectedBranch);
        localStorage.setItem("wantedTime", time);
        localStorage.setItem("wantedDate", date);
        localStorage.setItem("orderType", selectedOption);
        localStorage.setItem("referenceNumber", data.referenceNumber);
        localStorage.setItem("landmark", landmark);

        // if there is payment intent id, remove it since this is cod transaction
        localStorage.removeItem("paymentIntentID");
        // change value of cartTotal
        localStorage.removeItem("cartTotal");

        const orderAmount = voucherDiscount
          ? data.orderAmount * (1 - voucherDiscount)
          : data.orderAmount;

        localStorage.setItem("cartTotal", orderAmount);

        // needs to set the local storage first before redirect.
        setTimeout(() => {
          window.location.href = "/paymentSuccessful.html";
        }, 1000);
      })
      .catch((error) => {
        console.log(error);
      });
  });
}

export { submitFormCOD };
