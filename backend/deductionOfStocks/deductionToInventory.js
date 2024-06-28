const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getFirestore, Timestamp, FieldValue, Filter } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');


const db = getFirestore();

const express = require('express');
const router = express.Router();

router.post("/", async (req, res) => {
    const { cartItems } = req.body;

    try {
        for (const cartItem of cartItems) {
            console.log(`Processing cart item: ${JSON.stringify(cartItem)}`); // Log cart item details

            const productQuery = db.collection("products").where('menuName', '==', cartItem.name).limit(1);
            const productSnapshot = await productQuery.get();

            if (productSnapshot.empty) {
                return res.status(404).json({ message: `Menu item ${cartItem.name} not found` });
            }

            const menuDoc = productSnapshot.docs[0];
            const menuData = menuDoc.data();
            const ingredients = menuData.ingredients;

            for (const ingredient of ingredients) {
                console.log(`Processing ingredient: ${JSON.stringify(ingredient)}`); // Log ingredient details
                const ingredientQuery = db.collection('ingredients').where('ingredientsName', '==', ingredient.ingredientsName).limit(1);
                const ingredientSnapshot = await ingredientQuery.get();

                if (ingredientSnapshot.empty) {
                    return res.status(404).json({ message: `Ingredient ${ingredient.ingredientsName} not found in inventory` });
                }

                const ingredientDoc = ingredientSnapshot.docs[0];
                const ingredientDocId = ingredientDoc.id;
                const inventoryData = ingredientDoc.data();

                let requiredAmount = ingredient.amount * cartItem.quantity;
                let availableAmount = inventoryData.amount;

                if (ingredient.uom === 'Milliliters' && inventoryData.uom === 'Liters') {
                    requiredAmount = requiredAmount / 1000; // Convert to Liters
                } else if (ingredient.uom === 'Grams' && inventoryData.uom === 'Kilograms') {
                    requiredAmount = requiredAmount / 1000; // Convert to Kilograms
                } else if (inventoryData.uom === 'Milliliters' && ingredient.uom === 'Liters') {
                    requiredAmount = requiredAmount * 1000; // Convert to Milliliters
                } else if (inventoryData.uom === 'Grams' && ingredient.uom === 'Kilograms') {
                    requiredAmount = requiredAmount * 1000; // Convert to Grams
                }

                const remainingAmount = availableAmount - requiredAmount;

                if (remainingAmount < 0) {
                    return res.status(200).json({ status: 'out_of_stock', message: `${ingredient.ingredientsName} is out of stock` });
                }

                console.log(`Updating ingredient: ${ingredientDocId} with remaining amount: ${remainingAmount}`); // Log update details
                await db.collection('ingredients').doc(ingredientDocId).update({
                    amount: remainingAmount
                });

                console.log(`Ingredient: ${ingredient.ingredientsName}, Deducted: ${requiredAmount}, Remaining: ${remainingAmount}`);
            }
        }

        return res.status(200).json({ status: 'success', message: 'Ingredients deducted successfully' });
    } catch (error) {
        console.error('Error deducting ingredients:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;