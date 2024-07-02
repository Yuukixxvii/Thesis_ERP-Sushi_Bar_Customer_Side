const express = require('express');
const router = express.Router();
const axios = require('axios');

const { paymongoKey } = require("./checkoutSession");



router.get("/:paymentIntentID", async (req, res) => {
    const paymentIntentID = req.params.paymentIntentID;

    try{
        const options = {
        method: 'GET',
        url: `https://api.paymongo.com/v1/payment_intents/${paymentIntentID}`,
        headers: {
            accept: 'application/json',
            authorization: `Basic ${paymongoKey}`
        }
        };

        axios
        .request(options)
        .then(function (response) {
            const result = response.data;
            const paymentSucceeded = result.data.attributes.status;
            // Send these variables if payment successful
            console.log(result);
            const paymentMethod = result.data.attributes.payments[0].attributes.source.type;
            const paymentStatus = result.data.attributes.payments[0].attributes.status;
            const paymentID = result.data.attributes.payments[0].id;
            const amount = result.data.attributes.amount / 100;
            // (order.orderAmount / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

            const billingEmail = result.data.attributes.payments[0].attributes.billing.email
            const billingName = result.data.attributes.payments[0].attributes.billing.name
            const paidTimeStamp = result.data.attributes.payments[0].attributes.paid_at
            // Convert paid to proper date format
            const paidAtDateObject = new Date(paidTimeStamp * 1000);
            const paidAtToString = paidAtDateObject.toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })

            if(paymentSucceeded === "succeeded") {
                res.status(200).send({
                    paymentMethod: paymentMethod,
                    paymentStatus: paymentStatus,
                    paymentID: paymentID,
                    orderAmount: amount,
                    billingEmail: billingEmail,
                    billingName: billingName,
                    // Parse the date object to string
                    paidAtDate: paidAtToString,
                });
            }
            else {
                res.status(409).send({message: "Payment was not successful."})
            }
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
    }
    catch(error) {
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
    }



});

module.exports = router;