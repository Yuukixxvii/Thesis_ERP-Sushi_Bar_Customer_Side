const paymongoOptions = (
  paymongoKey,
  requestBody,
  failURL,
  cartItemsArray,
  successURL,
  generateReference
) => {
  try {
    const paymongoOptions = {
      method: "POST",
      url: "https://api.paymongo.com/v1/checkout_sessions",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        authorization: `Basic ${paymongoKey}`,
      },
      data: {
        data: {
          attributes: {
            billing: {
              name: `${requestBody.firstName} ${requestBody.lastName}`,
              email: requestBody.email,
              phone: requestBody.phoneNumber,
            },
            send_email_receipt: true,
            show_description: true,
            show_line_items: true,
            cancel_url: failURL,
            line_items: cartItemsArray,
            payment_method_types: [
              "gcash",
              "card",
              "dob",
              "dob_ubp",
              "grab_pay",
              "paymaya",
              "brankas_bdo",
              "brankas_landbank",
              "brankas_metrobank",
              "billease", //cod
            ],
            reference_number: generateReference(),
            success_url: successURL,
            statement_descriptor: "Gryn Wasabi Sushi Bar",
            description:
              "Gyrn Wasabi Sushi Bar. If you used a voucher, you will not see it from the list of items. The voucher amount is automatically deducted from the item price.",
          },
        },
      },
    };

    return paymongoOptions;
  } catch (error) {
    console.error("Error!", error.message);
  }
};

module.exports = paymongoOptions;
