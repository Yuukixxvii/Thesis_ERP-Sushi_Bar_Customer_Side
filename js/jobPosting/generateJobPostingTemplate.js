const generateJobPostingTemplate = (jobPostData, id) => {
  const jobPostHTML = `
      <div
          class="bg-gray-800 bg-opacity-75 rounded-xl shadow-xl p-8 w-full mx-auto hover:bg-opacity-90 transition-shadow duration-300 "
        >
          <h2 class="text-2xl font-extrabold text-white">
            Job Position: ${
              jobPostData.role.charAt(0).toUpperCase() +
              jobPostData.role.slice(1).toLowerCase()
            }
            </h2>
          <p class="text-white font-bold mt-2 text-lg">  ${
            jobPostData.jobType
          } </p>
          <div class="mt-4">
            <span
              class="inline-block bg-green-100 text-green-600 px-3 py-1 text-sm rounded-full mr-2 mb-2"
              > ${jobPostData.category} </span
            >
            <span
              class="inline-block bg-blue-100 text-blue-600 px-3 py-1 text-sm rounded-full mr-2 mb-2"
              > ${jobPostData.branch} </span
            >
          </div>

          <p class="bg-gray-100 text-black px-3 py-1 text-sm rounded-lg mt-4 truncate">
          ${jobPostData.jobDescription}
          </p>
        <button data-job-id="${id}" class="view-jobDescription-button mt-6 w-full bg-yellow-400 text-white font-bold py-2 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors">View Job Description</button>
         <button data-qualifications-id="${id}" class="view-qualifications-button mt-6 w-full bg-yellow-400 text-white font-bold py-2 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors">View Qualifications</button>
           <button data-applyForJob-id="${id}" class="view-applyForJob-button mt-6 w-full bg-yellow-400 text-white font-bold py-2 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors">Apply For This Job</button>
        </div>
    `;
  return jobPostHTML;
};

export { generateJobPostingTemplate };
