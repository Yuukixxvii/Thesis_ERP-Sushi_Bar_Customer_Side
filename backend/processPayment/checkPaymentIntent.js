const { Router } = require("express");
const axios = require("axios");

const { paymongoKey } = require("./checkoutSession.js");
const { db, Timestamp } = require("../firebaseAdmin.js");
const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp.js");
const { convertWantedOrderDate } = require("./convertWantedOrderDate.js");

const router = Router();

router.post("/:paymentIntentID", async (req, res) => {
  const paymentIntentID = req.params.paymentIntentID;

  console.log(paymentIntentID);

  try {
    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);

    const customerCartDocSnapshot = await customerCartDocRef.get();

    if (customerCartDocSnapshot.exists) {
      console.log("hello");
      const userCartData = customerCartDocSnapshot.data();

      const options = {
        method: "GET",
        url: `https://api.paymongo.com/v1/payment_intents/${paymentIntentID}`,
        headers: {
          accept: "application/json",
          authorization: `Basic ${paymongoKey}`,
        },
      };

      axios
        .request(options)
        .then(async function (response) {
          const result = response.data;
          console.log(result.data.attributes.status);
          const paymentSucceeded = result.data.attributes.status;
          // Send these variables if payment successful
          const paymentMethod =
            result.data.attributes.payments[0].attributes.source.type;
          const paymentStatus =
            result.data.attributes.payments[0].attributes.status;
          const paymentID = result.data.attributes.payments[0].id;
          const amount = result.data.attributes.amount / 100;

          const billingEmail =
            result.data.attributes.payments[0].attributes.billing.email;
          const billingName =
            result.data.attributes.payments[0].attributes.billing.name;
          const paidTimeStamp =
            result.data.attributes.payments[0].attributes.paid_at;
          // Convert paid to proper date format
          const paidAtDateObject = new Date(paidTimeStamp * 1000);
          const paidAtToString = paidAtDateObject.toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });

          if (paymentSucceeded === "succeeded") {
            const { formattedDate, fireStoreTimestamp } =
              convertWantedOrderDate(
                userCartData.wantedDate,
                userCartData.wantedTime,
                Timestamp
              );

            const timestamp = Timestamp.now();
            const timestampString = convertToDateTimestamp(timestamp.toDate());

            await customerCartDocRef.update({
              paymentMethod: paymentMethod,
              paymentStatus: paymentStatus,
              paymentID: paymentID,
              orderAmount: amount,
              billingEmail: billingEmail,
              billingName: billingName,
              customerID: req.user.uid,
              createdAt: timestamp,
              createdAtString: timestampString,
              wantedDateTimestamp: fireStoreTimestamp,
              wantedDateString: formattedDate,
              assignedDriver: "none",
              orderStatus: `Not yet ready for ${userCartData.orderType}`,
              // Parse the date object to string
              paidAtDate: paidAtToString,
            });

            const newCustomerCartSnapshot = await customerCartDocRef.get();

            const newCustomerCartData = newCustomerCartSnapshot.data();

            const paidOrdersRef = db.collection("paidOrders");

            // add customer cart to paid orders collection
            await paidOrdersRef.add({
              ...newCustomerCartData,
            });

            // delete the customer cart
            await customerCartDocRef.delete();

            res.status(200).json({
              message: "Payment Successful! Thank you for buying!",
              orderData: newCustomerCartData,
            });
          } else {
            return res.status(409).send("Payment was not successful.");
          }
        })
        .catch(function (error) {
          if (error.response) {
            console.log("Error data:", error.response.data);
            console.log("Error status:", error.response.status);
            console.log("Error headers:", error.response.headers);
            res.status(error.response.status).send(error.response.data);
          } else if (error.request) {
            console.log("Error request:", error.request);
            res.status(500).send("No response received from PayMongo");
          } else {
            console.log("Error message:", error.message);
            res.status(500).send(error.message);
          }
        });
    } else {
      return res.status(404).send("Your cart does not exist!");
    }
  } catch (error) {
    if (error.response) {
      console.log("Error data:", error.response.data);
      console.log("Error status:", error.response.status);
      console.log("Error headers:", error.response.headers);
      res.status(error.response.status).send(error.response.data);
    } else if (error.request) {
      console.log("Error request:", error.request);
      res.status(500).send("No response received from PayMongo");
    } else {
      console.log("Error message:", error.message);
      res.status(500).send(error.message);
    }
  }
});

module.exports = router;
