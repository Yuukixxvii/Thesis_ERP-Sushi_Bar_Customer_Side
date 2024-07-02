const express = require('express');
const router = express.Router();
const axios = require('axios');
const path = require('path');

// used for generating unique reference number
const crypto = require('crypto');

// Development
const successURL = "http://localhost:8888/paymentSuccessful.html"
const failURL = "http://localhost:8888/checkout.html"
require('dotenv').config({ path: path.resolve(__dirname, '../../api_keys.env') });

// Production
// const successURL = "https://gryn-wasabi-sushi-bar-test.onrender.com/paymentSuccessful.html"
// const failURL = "https://gryn-wasabi-sushi-bar-test.onrender.com/checkout.html"
// require('dotenv').config({ path: '/etc/secrets/api_keys.env' });

const paymongoKey = Buffer.from(process.env.PAYMONGO_API_KEY).toString('base64');

function generateReference(prefix = "REF-") {
    // Get current date in YYMMDD format
    const date = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  
    // Generate a random alphanumeric string of length 4
    const randComponent = crypto.randomBytes(2).toString('hex').toUpperCase();
  
    // Concatenate all parts
    const rawReference = `${prefix}${date}${randComponent}`;
  
    // Generate checksum (simple example)
    const checksum = rawReference.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % 10;

    // Final reference number
    const referenceNumber = `${rawReference}${checksum}`;

    return referenceNumber
    // The function can theoretically support up to 24,374,784,000 unique reference numbers.

}


router.post("/", async (req, res) => {
    const requestBody = req.body;

    const deliveryFee = parseFloat(requestBody.deliveryFee) || 0;
    console.log(deliveryFee);
    const cartItemsObject = requestBody.cartItemsConverted;
    const voucherDiscount = parseFloat(requestBody.voucherDiscount) || 0;

    let totalItemAmount = 0;

    // Calculate the total amount of cart items
    cartItemsObject.forEach(item => {
        totalItemAmount += item.price * item.quantity;
    });

    // Proportionally distribute the discount among the items
    const cartItemsArray = cartItemsObject.map(item => {
        const itemAmount = item.price * item.quantity;
        const discountProportion = (itemAmount / totalItemAmount) * voucherDiscount;
        const discountedAmount = itemAmount - discountProportion;
        return {
            currency: 'PHP',
            amount: Math.round(discountedAmount / item.quantity), // Divide discounted amount back to item price
            name: item.name,
            quantity: item.quantity,
        };
    });

    // Adding delivery fee as a line item
    cartItemsArray.push({
        currency: 'PHP',
        amount: deliveryFee * 100, // Convert delivery fee to centavos
        name: 'Delivery Fee',
        quantity: 1,
    });

    const options = {
        method: 'POST',
        url: 'https://api.paymongo.com/v1/checkout_sessions',
        headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
            authorization: `Basic ${paymongoKey}`
        },
        data: {
            data: {
                attributes: {
                    billing: {
                        name: requestBody.firstName,
                        email: requestBody.email,
                        phone: requestBody.phoneNumber
                    },
                    send_email_receipt: true,
                    show_description: true,
                    show_line_items: true,
                    cancel_url: failURL,
                    line_items: cartItemsArray,
                    payment_method_types: [
                        'gcash',
                        'card',
                        'dob',
                        'dob_ubp',
                        'grab_pay',
                        'paymaya',
                        'brankas_bdo',
                        'brankas_landbank',
                        'brankas_metrobank',
                        'billease' //cod
                    ],
                    reference_number: generateReference(),
                    success_url: successURL,
                    statement_descriptor: 'Gryn Wasabi Sushi Bar',
                    description: 'This is your online receipt.'
                }
            }
        }
    };

    axios
    .request(options)
    .then(function (response) {
        console.log(response.data);
        console.log(response.data.data.attributes.payment_intent);

        res.status(200).send({
            checkout_url: response.data.data.attributes.checkout_url,
            paymentIntentID: response.data.data.attributes.payment_intent.id,
            referenceNumber: response.data.data.attributes.reference_number,
        });
    })
    .catch(function (error) {
        if (error.response) {
            console.log('Error data:', error.response.data);
            console.log('Error status:', error.response.status);
            console.log('Error headers:', error.response.headers);
            res.status(error.response.status).send(error.response.data);
        } else if (error.request) {
            console.log('Error request:', error.request);
            res.status(500).send('No response received from PayMongo');
        } else {
            console.log('Error message:', error.message);
            res.status(500).send(error.message);
        }
    });
});


module.exports = { router, paymongoKey, generateReference };