const calculateDistances = (userLat, userLon, branches) => {
  console.log(userLat, userLon, branches);
  var userLocation = L.latLng(userLat, userLon);
  var distances = branches.map(function (branch) {
    var branchLocation = L.latLng(branch.lat, branch.lon);
    var distance = userLocation.distanceTo(branchLocation) / 1000; // distance in km
    return {
      name: branch.name,
      distance: distance.toFixed(2),
    };
  });

  distances.sort(function (a, b) {
    return a.distance - b.distance;
  });

  console.log(distances);
  return distances;
};

export { calculateDistances };
