const geoCodeAddress = async (pinAddress, callback) => {
  var url = `https://nominatim.openstreetmap.org/search?format=json&q=${pinAddress}`;
  fetch(url)
    .then((response) => response.json())
    .then((data) => {
      if (data.length > 0) {
        callback(data[0]);
      } else {
        alert("Address not found");
      }
    })
    .catch((error) => {
      console.error("Error:", error);
    });
};

export { geoCodeAddress };
