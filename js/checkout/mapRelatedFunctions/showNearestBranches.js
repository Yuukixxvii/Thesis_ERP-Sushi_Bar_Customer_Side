const showNearestBranches = (distances) => {
  var message = "Nearest Gryn Wasabi Sushi Bar's branches:<br>";
  var nearestBranches = distances.slice(0, 2); // Get the two nearest branches
  nearestBranches.forEach(function (branch) {
    message += branch.name + ": " + branch.distance + " km<br>";
  });
  return message;
};

export { showNearestBranches };
