const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getFirestore, Timestamp, FieldValue, Filter } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

const db = getFirestore();

const express = require('express');
const router = express.Router();

function normalizePhoneNumber(phone) {
    if (phone.startsWith('09')) {
        return '+63' + phone.substring(1);
    }
    if (phone.startsWith('+63')) {
        return phone;
    }
    throw new Error('Invalid phone number format. Must start with +63 or 09.');
}


router.post("/", async (req, res) => {

    try{
        const userData = req.body;
    
        let username = userData.firstName + userData.lastName;
        const normalizedPhone = normalizePhoneNumber(userData.phoneNumber);
    
        const userRecord = await getAuth()
            .createUser({
                email: userData.email,
                emailVerified: false,
                phoneNumber: normalizedPhone,
                password: userData.password,
                displayName: username,
                disabled: false
            });
    
            const creationTimestamp = Timestamp.now();
    
            await db.collection('customers').doc(userRecord.uid).set({
                firstName: userData.firstName,
                lastName: userData.lastName,
                phoneNumber: userRecord.phoneNumber,
                email: userRecord.email,
                emailVerified: userRecord.emailVerified,
                displayName: userRecord.displayName,
                disabled: userRecord.disabled,
                address: userData.address,
                createdAt: creationTimestamp,
            })
            .then(() => {
                res.status(200).send();
            })
            .catch((error) => {
                console.log(error);
                res.status(409).json({ message: error.message });
            })
    }
    catch(err) {
        console.log(err);
        res.status(409).json({ message: err.message });
    }



});

module.exports = router;