import {
  collection,
  onSnapshot,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";
import { generateJobPostingTemplate } from "./generateJobPostingTemplate.js";
import { showJobDescription } from "./showJobDescription.js";
import { showQualifications } from "./showQualifications.js";
import { showApplyForJob } from "./showApplyForJobForm.js";
// import { showJobDescription } from "./showJobDescription.js";

const fetchJobPosting = (user) => {
  const jobPostingRef = collection(db, "jobPosting");
  const jobPostingQuery = query(jobPostingRef, orderBy("createdAt", "desc"));
  const jobContainer = document.getElementById("jobCardContainer"); // Target container for job posts

  const jobPostDataArray = [];

  onSnapshot(jobPostingQuery, (snapshot) => {
    jobContainer.innerHTML = ""; // Clear existing content to refresh with real-time updates
    snapshot.forEach((doc) => {
      const jobData = { id: doc.id, ...doc.data() };
      jobPostDataArray.push(jobData);
      const jobPostHTML = generateJobPostingTemplate(jobData, jobData.id);
      jobContainer.insertAdjacentHTML("beforeend", jobPostHTML);
    });

    // Event listeners for modals
    document
      .querySelectorAll(".view-jobDescription-button")
      .forEach((button) => {
        button.addEventListener("click", async (event) => {
          const jobId = event.target.getAttribute("data-job-id");
          await showJobDescription(jobPostDataArray, jobId);
        });
      });

    document
      .querySelectorAll(".view-qualifications-button")
      .forEach((button) => {
        button.addEventListener("click", async (event) => {
          const jobId = event.target.getAttribute("data-qualifications-id");
          await showQualifications(jobPostDataArray, jobId);
        });
      });

    document.querySelectorAll(".view-applyForJob-button").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const jobId = event.target.getAttribute("data-applyForJob-id");
        await showApplyForJob(jobPostDataArray, jobId, user);
      });
    });
  });
};

export { fetchJobPosting };
