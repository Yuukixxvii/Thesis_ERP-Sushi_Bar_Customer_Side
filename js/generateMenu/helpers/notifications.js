// Call this function for cart success notification

export function showNotification(notifId, textId, message) {
  const notif = document.getElementById(notifId);
  const text = document.getElementById(textId);
  text.textContent = message;

  notif.classList.remove("hidden");
  notif.classList.remove("opacity-0");
  notif.classList.add("opacity-100");

  setTimeout(() => {
    notif.classList.remove("opacity-100");
    notif.classList.add("opacity-0");
    setTimeout(() => notif.classList.add("hidden"), 300); // Hide after fade-out transition
  }, 500); // Show for 3 seconds
}

export function successNotifCart() {
  showNotification(
    "cart-success-notif",
    "cart-success-text",
    "Item added to cart!"
  );
}

// Call this function for product overview success notification
export function successNotifOverview() {
  showNotification(
    "overview-success-notif",
    "overview-success-text",
    "Item added from product overview!"
  );
}
