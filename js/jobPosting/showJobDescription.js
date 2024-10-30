export async function showJobDescription(jobPostData, id) {
  const job = jobPostData.find((job) => job.id === id);

  // Find the specific order that matches the orderId
  const modalContent = document.getElementById(
    "jobDescription-details-content"
  );
  const modal = document.getElementById("jobDescription-modal");

  let jobDescriptionHTML = `
  <p class="whitespace-pre-line"> ${job.jobDescription}</p>
  `;

  // Insert the HTML into the modal content and show the modal
  modalContent.innerHTML = jobDescriptionHTML;
  modal.classList.remove("hidden");
}
