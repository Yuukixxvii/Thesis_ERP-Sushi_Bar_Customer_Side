const { initializeApp, applicationDefault } = require("firebase-admin/app");
const {
  getFirestore,
  Timestamp,
  FieldValue,
  Filter,
} = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
// Development
const serviceAccount = require("../../firebaseSA.json");
// Production

// let serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
require("dotenv").config({ path: "/etc/secrets/algolia_keys.env" });

const admin = require("firebase-admin");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = getFirestore();
db.settings({ ignoreUndefinedProperties: true });

const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
  const { menuId } = req.body;

  try {
    const menuRef = db.collection("products").doc(menuId);
    const menuDoc = await menuRef.get();

    if (!menuDoc.exists) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    const menuData = menuDoc.data();
    const ingredients = menuData.ingredients;

    for (const ingredient of ingredients) {
      const ingredientQuery = db
        .collection("ingredients")
        .where("ingredientsName", "==", ingredient.ingredientsName)
        .limit(1);
      const ingredientSnapshot = await ingredientQuery.get();

      if (ingredientSnapshot.empty) {
        return res
          .status(404)
          .json({
            message: `Ingredient ${ingredient.ingredientsName} not found in inventory`,
          });
      }

      const ingredientDoc = ingredientSnapshot.docs[0];
      const inventoryData = ingredientDoc.data();

      let requiredAmount = ingredient.amount;
      let availableAmount = inventoryData.amount;

      if (ingredient.uom === "Milliliters" && inventoryData.uom === "Liters") {
        requiredAmount = requiredAmount / 1000; // Convert to Liters
      } else if (
        ingredient.uom === "Grams" &&
        inventoryData.uom === "Kilograms"
      ) {
        requiredAmount = requiredAmount / 1000; // Convert to Kilograms
      } else if (
        inventoryData.uom === "Milliliters" &&
        ingredient.uom === "Liters"
      ) {
        requiredAmount = requiredAmount * 1000; // Convert to Milliliters
      } else if (
        inventoryData.uom === "Grams" &&
        ingredient.uom === "Kilograms"
      ) {
        requiredAmount = requiredAmount * 1000; // Convert to Grams
      }

      const remainingAmount = availableAmount - requiredAmount;
      console.log(
        `Ingredient: ${ingredient.ingredientsName}, Required: ${requiredAmount}, Available: ${availableAmount}, Remaining: ${remainingAmount}`
      );

      if (remainingAmount < 0) {
        return res
          .status(200)
          .json({
            status: "out_of_stock",
            message: `${menuData.menuName} is out of stock`,
          });
      }
    }

    return res
      .status(200)
      .json({ status: "in_stock", message: "All ingredients are in stock" });
  } catch (error) {
    console.error("Error checking stock:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
