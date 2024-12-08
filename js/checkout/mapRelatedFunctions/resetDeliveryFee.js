export function resetDeliveryFee() {
  const deliveryFee = 0;
  localStorage.setItem("deliveryFee", deliveryFee);
  document.getElementById("delivery-fee").textContent = `₱${deliveryFee}`;
}
