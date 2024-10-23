export function updatePagination(filteredOrders, currentPage, ordersPerPage) {
  const currentPageSpan = document.getElementById("current-page");
  const totalPagesSpan = document.getElementById("total-pages");
  const previousPageButton = document.getElementById("previous-page");
  const nextPageButton = document.getElementById("next-page1");

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  totalPagesSpan.textContent = totalPages;
  currentPageSpan.textContent = currentPage;

  // Disable and add Tailwind classes when at page 1
  previousPageButton.disabled = currentPage === 1;
  if (currentPage === 1) {
    previousPageButton.classList.add(
      "bg-gray-300",
      "cursor-not-allowed",
      "text-gray-500"
    );
    previousPageButton.classList.remove(
      "bg-blue-500",
      "hover:bg-blue-600",
      "text-white"
    );
  } else {
    previousPageButton.classList.remove(
      "bg-gray-300",
      "cursor-not-allowed",
      "text-gray-500"
    );
    previousPageButton.classList.add(
      "bg-blue-500",
      "hover:bg-blue-600",
      "text-white"
    );
  }

  // Disable and add Tailwind classes when at the last page
  nextPageButton.disabled = currentPage === totalPages;
  console.log(nextPageButton.disabled);
  if (currentPage === totalPages) {
    nextPageButton.classList.add(
      "bg-gray-300",
      "cursor-not-allowed",
      "text-gray-500"
    );
    nextPageButton.classList.remove(
      "bg-blue-500",
      "hover:bg-blue-600",
      "text-white"
    );
  } else {
    nextPageButton.classList.remove(
      "bg-gray-300",
      "cursor-not-allowed",
      "text-gray-500"
    );
    nextPageButton.classList.add(
      "bg-blue-500",
      "hover:bg-blue-600",
      "text-white"
    );
  }
}
