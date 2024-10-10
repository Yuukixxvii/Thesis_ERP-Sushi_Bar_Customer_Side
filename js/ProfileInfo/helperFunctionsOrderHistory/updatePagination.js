export function updatePagination(filteredOrders, currentPage, ordersPerPage) {
  const currentPageSpan = document.getElementById("current-page");
  const totalPagesSpan = document.getElementById("total-pages");
  const previousPageButton = document.getElementById("previous-page");
  const nextPageButton = document.getElementById("next-page");

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  totalPagesSpan.textContent = totalPages;
  currentPageSpan.textContent = currentPage;

  previousPageButton.disabled = currentPage === 1;
  nextPageButton.disabled = currentPage === totalPages;
}
