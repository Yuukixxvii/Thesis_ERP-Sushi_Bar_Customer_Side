const { Router } = require("express");
const axios = require("axios");

const router = Router();

// List of Luzon provinces, regions, and key locations
const LUZON_KEYWORDS = [
  // National Capital Region (Metro Manila)
  "Metro Manila",
  "Quezon City",
  "Manila",
  "Makati",
  "Pasig",
  "Mandaluyong",
  "Pasay",
  "Paranaque",
  "Las Pinas",
  "Caloocan",
  "Malabon",
  "Navotas",
  "Valenzuela",
  "Taguig",
  "Pateros",
  "San Juan",

  // Central Luzon (Region III)
  "Aurora",
  "Bataan",
  "Bulacan",
  "Nueva Ecija",
  "Pampanga",
  "Tarlac",
  "Zambales",

  // CALABARZON (Region IV-A)
  "Cavite",
  "Laguna",
  "Batangas",
  "Rizal",
  "Quezon",

  // MIMAROPA (Region IV-B)
  "Occidental Mindoro",
  "Oriental Mindoro",
  "Marinduque",
  "Romblon",

  // Ilocos Region (Region I)
  "Ilocos Norte",
  "Ilocos Sur",
  "La Union",
  "Pangasinan",

  // Cordillera Administrative Region (CAR)
  "Abra",
  "Benguet",
  "Ifugao",
  "Kalinga",
  "Mountain Province",
  "Apayao",

  // Cagayan Valley (Region II)
  "Batanes",
  "Cagayan",
  "Isabela",
  "Nueva Vizcaya",
  "Quirino",
];

router.get("/", async (req, res) => {
  try {
    const { input } = req.query;
    const GOOGLE_API_KEY = process.env.VITE_GOOGLE_API_KEY;

    if (!input) {
      return res.status(400).json({ message: "Input query is required." });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/place/autocomplete/json`,
      {
        params: {
          input,
          key: GOOGLE_API_KEY,
          components: "country:PH",
        },
      }
    );

    if (response.data.predictions.length === 0) {
      const errorMsg = response.data?.error_message || "";
      const status = response.data?.status || "";

      console.log("List of address error msg: ", errorMsg);

      return res.status(403).json({
        message: `${status}. Billing is not enabled so you cannot use this feature...`,
      });
    }

    // Filter only locations that match Luzon-based provinces/cities
    const filteredPredictions = response.data.predictions.filter((prediction) =>
      LUZON_KEYWORDS.some((keyword) =>
        prediction.description.toLowerCase().includes(keyword.toLowerCase())
      )
    );

    res.status(200).json(filteredPredictions);
  } catch (error) {
    console.error("Error fetching address suggestions:", error);
    res.status(500).json({ message: "Error fetching address suggestions." });
  }
});

module.exports = router;
