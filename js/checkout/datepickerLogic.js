// Define the minimum date
const today = new Date();
const minDate = today.toISOString().split("T")[0]; // Format as YYYY-MM-DD
const maxDateObj = new Date();
maxDateObj.setFullYear(2050);
const maxDate = maxDateObj.toISOString().split("T")[0]; // Format as YYYY-MM-DD

// Initialize Flatpickr with the minimum date
const datepicker = flatpickr("#date-picker", {
  minDate: minDate,
  maxDate: maxDate,
  enableTime: true,
  minTime: "09:00",
  maxTime: "17:00",
  onChange: function (selectedDates, dateStr, instance) {
    const selectedDate = new Date(selectedDates[0]);
    const currentDate = new Date();

    const currentHours = currentDate.getHours();
    const currentMinutes = currentDate.getMinutes();

    // If the time is past 5:00 PM, disable today's date
    if (currentHours >= 17 && currentMinutes > 0) {
      const nextDay = new Date(currentDate);
      nextDay.setDate(currentDate.getDate() + 1);

      // Disable the current date and set minDate to the next day
      instance.set("minDate", nextDay);
      instance.set("minTime", "09:00"); // Default start time for the next day
      instance.set("maxTime", "17:00"); // Default end time for the next day
    } else if (selectedDate.toDateString() === currentDate.toDateString()) {
      // If it's today's date and before 5:00 PM, adjust the minTime to the current time
      const formattedMinTime = `${currentHours}:${currentMinutes}`;
      instance.set("minTime", formattedMinTime);
      instance.set("maxTime", "17:00");
    } else {
      // For future dates, reset minTime and maxTime to default
      instance.set("minTime", "09:00");
      instance.set("maxTime", "17:00");
    }
  },
});

// Styling the date picker
const calendarContainer = datepicker.calendarContainer;
const calendarMonthNav = datepicker.monthNav;
const calendarNextMonthNav = datepicker.nextMonthNav;
const calendarPrevMonthNav = datepicker.prevMonthNav;
const calendarDaysContainer = datepicker.daysContainer;

calendarContainer.className = `${calendarContainer.className} bg-white p-4 border border-blue-gray-50 rounded-lg shadow-lg shadow-blue-gray-500/10 font-sans text-sm font-normal text-blue-gray-500 focus:outline-none break-words whitespace-normal`;

calendarMonthNav.className = `${calendarMonthNav.className} flex items-center justify-between mb-4 [&>div.flatpickr-month]:-translate-y-3`;

calendarNextMonthNav.className = `${calendarNextMonthNav.className} absolute !top-2.5 !right-1.5 h-6 w-6 bg-transparent hover:bg-blue-gray-50 !p-1 rounded-md transition-colors duration-300`;

calendarPrevMonthNav.className = `${calendarPrevMonthNav.className} absolute !top-2.5 !left-1.5 h-6 w-6 bg-transparent hover:bg-blue-gray-50 !p-1 rounded-md transition-colors duration-300`;

calendarDaysContainer.className = `${calendarDaysContainer.className} [&_span.flatpickr-day]:!rounded-md [&_span.flatpickr-day.selected]:!bg-gray-900 [&_span.flatpickr-day.selected]:!border-gray-900`;
