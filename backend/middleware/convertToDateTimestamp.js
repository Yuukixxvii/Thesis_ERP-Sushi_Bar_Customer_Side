const convertToDateTimestamp = (firestoreTimestamp) => {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const localDate = new Date(
    firestoreTimestamp.toLocaleString("en-US", { timeZone: "Asia/Singapore" })
  );

  const day = localDate.getDate();
  const month = monthNames[localDate.getMonth()];
  const year = localDate.getFullYear();
  let hours = localDate.getHours();
  const minutes = localDate.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";

  // Convert hours from 24-hour to 12-hour format
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

  // Construct the formatted date string
  return `${month} ${day}, ${year} at ${hours}:${formattedMinutes} ${ampm}`;
};

module.exports = {
  convertToDateTimestamp,
};
