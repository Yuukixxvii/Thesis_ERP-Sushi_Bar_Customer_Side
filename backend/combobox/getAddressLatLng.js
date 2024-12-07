const { Router } = require("express");
const axios = require("axios");

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { placeId } = req.query; // Get the Place ID from the query params
    const GOOGLE_API_KEY = process.env.VITE_GOOGLE_API_KEY;

    if (!placeId) {
      return res.status(400).json({ message: "Place ID is required." });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/place/details/json`,
      {
        params: {
          place_id: placeId,
          key: GOOGLE_API_KEY,
        },
      }
    );

    const location = response.data.result.geometry.location;

    res.status(200).json(location); // Return { lat: xx, lng: yy }
  } catch (error) {
    console.error("Error fetching location details:", error);
    res.status(500).json({ message: "Error fetching location details." });
  }
});

module.exports = router;
