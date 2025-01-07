import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";

export async function resetDeliveryFee() {
  // update delivery fee
  try {
    const user = await getCurrentUserInfo();

    // reset the delivery fee to zero.
    await fetchRequestComponent(0, "PUT", "/updateDeliveryFee", user);

    document.getElementById("delivery-fee").textContent = `₱0.00`;
  } catch (error) {
    console.log(error);
  }
}
