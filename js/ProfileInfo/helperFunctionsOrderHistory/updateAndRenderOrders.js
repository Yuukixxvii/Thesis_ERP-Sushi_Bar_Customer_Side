import { renderOrders } from "./renderOrders.js";

export function updateAndRenderOrders(
  allOrders,
  user,
  currentPage,
  ordersPerPage
) {
  // Ensure the orders are sorted by createdAt
  allOrders.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
  const filteredOrders = allOrders;
  renderOrders(filteredOrders, currentPage, ordersPerPage, user);
}
