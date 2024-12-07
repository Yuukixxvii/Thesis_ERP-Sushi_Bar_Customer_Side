const { Router } = require("express");
const axios = require("axios");

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { input } = req.query; // Get user's input from query params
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

    res.status(200).json(response.data.predictions);
  } catch (error) {
    console.error("Error fetching address suggestions:", error);
    res.status(500).json({ message: "Error fetching address suggestions." });
  }
});

module.exports = router;
