export async function showQualifications(jobPostData, id) {
  const job = jobPostData.find((job) => job.id === id);

  // Find the specific order that matches the orderId
  const modalContent = document.getElementById(
    "qualifications-details-content"
  );
  const modal = document.getElementById("qualifications-modal");

  let qualificationsHTML = `
  <p class="whitespace-pre-line"> ${job.qualifications}</p>
  `;

  // Insert the HTML into the modal content and show the modal
  modalContent.innerHTML = qualificationsHTML;
  modal.classList.remove("hidden");
}
