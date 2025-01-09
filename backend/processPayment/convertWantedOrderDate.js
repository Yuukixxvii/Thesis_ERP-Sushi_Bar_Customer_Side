const convertWantedOrderDate = (wantedDate, wantedTime, Timestamp) => {
  try {
    // Convert date and time strings into a single JavaScript Date object
    const fullDate = new Date(`${wantedDate} ${wantedTime}`);
    const fireStoreTimestamp = Timestamp.fromDate(fullDate);

    // Convert Firestore Timestamp to JavaScript Date object
    const dateObject = fireStoreTimestamp.toDate();

    // THis is for wantedDateString
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true, // This will make it 12-hour format with AM/PM
    };

    const formattedDate = new Intl.DateTimeFormat("en-US", options).format(
      dateObject
    );

    return { formattedDate, fireStoreTimestamp };
  } catch (error) {
    console.error("Error!", error.message);
  }
};

module.exports = {
  convertWantedOrderDate,
};
