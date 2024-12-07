import { fetchRequestComponent } from "../fetchRequestComponent.js";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { storage } from "../firebaseconfig.js";
// Validation for file type
function validateFile(file) {
  const allowedExtensions = /(\.pdf|\.doc|\.docx)$/i;
  return allowedExtensions.test(file.name);
}

const uploadFileAndGetURL = async (file) => {
  // Generate a unique file name using a timestamp and a random string
  const uniqueFileName = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 15)}-${file.name}`;

  const storageRef = ref(storage, `jobApplicationFiles/${uniqueFileName}`);
  await uploadBytes(storageRef, file); // Upload the file
  const downloadURL = await getDownloadURL(storageRef); // Get the download URL
  const imageObject = {
    downloadURL: downloadURL,
    fileID: uniqueFileName,
  };
  return imageObject;
};

const submitFormToServer = async (jobApplicationObject, user, file) => {
  const modal = document.getElementById("applyForJob-modal");
  let fileDownloadURLObject;

  try {
    fileDownloadURLObject = await uploadFileAndGetURL(file);

    jobApplicationObject.downloadURL = fileDownloadURLObject.downloadURL;
    jobApplicationObject.fileID = fileDownloadURLObject.fileID;

    await fetchRequestComponent(
      jobApplicationObject,
      "POST",
      "/submitJobApplication",
      user
    );

    showModal("Submission Successful!", "success");
    modal.classList.add("hidden");
  } catch (error) {
    console.log("Error!", error.message);

    if (fileDownloadURLObject) {
      const fileRef = ref(
        storage,
        "jobApplicationFiles/" + fileDownloadURLObject.fileID
      );
      await deleteObject(fileRef);
    }

    showModal("Error! Submission Failed!", "error");
  }
};

// Modal function to replace alerts
const showModal = (message, type) => {
  const existingModal = document.getElementById("custom-modal");
  if (existingModal) existingModal.remove();

  const modalHtml = `
    <div id="custom-modal" class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div class="bg-gradient-to-r from-gray-400 via-gray-500 to-gray-600 rounded-lg p-6 shadow-xl max-w-md w-full text-center">
        <h2 class="text-2xl font-extrabold ${
          type === "success"
            ? "text-green-300"
            : type === "error"
            ? "text-red-300"
            : "text-white"
        } mb-4">
          ${
            type === "success"
              ? "✅ Success"
              : type === "error"
              ? "🚨 Error"
              : "ℹ️ Info"
          }
        </h2>
        <p class="text-white text-lg mb-6">${message}</p>
        <button id="close-modal-btn" class="px-5 py-2 bg-black text-white rounded-full font-semibold hover:opacity-80 transform transition-transform duration-200">
          Close
        </button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHtml);

  const closeModalBtn = document.getElementById("close-modal-btn");
  const modalElement = document.getElementById("custom-modal");

  const closeModal = () => {
    modalElement.remove();
  };

  closeModalBtn.addEventListener("click", closeModal);

  modalElement.addEventListener("click", (event) => {
    if (event.target === modalElement) closeModal();
  });
};

export async function showApplyForJob(jobPostData, id, user) {
  const job = jobPostData.find((job) => job.id === id);

  // Find the specific order that matches the orderId
  const modalContent = document.getElementById("applyForJob-details-content");
  const modal = document.getElementById("applyForJob-modal");

  // Create unique IDs for form elements
  const formId = `submitApplicationForm-${id}`;
  const nameId = `name-${id}`;
  const emailId = `email-${id}`;

  const phoneId = `phoneNumber-${id}`;
  const resumeId = `resume-${id}`;

  let applyForJobHTML = `
        <div class="relative bg-white rounded-lg shadow dark:bg-gray-700">
          <div
            class="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600"
          >
            <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                Apply for  ${
                  job.role.charAt(0).toUpperCase() +
                  job.role.slice(1).toLowerCase()
                } Role
            </h3>
          </div>
          <div class="p-4 md:p-5">
            <form class="space-y-4 mt-6" action="#" id="${formId}">
              <div>
                <label
                  for="${nameId}"
                  class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                  >Full Name</label
                >
                <input
                  type="text"
                  name="Name"
                  id="${nameId}"
                  maxlength="100"
                  class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white"
                  readOnly
                  disabled
                  value="${user.displayName}"
                  placeholder="Jane Doe"
                  required
                />
              </div>
              <div>
                <label
                  for="${emailId}"
                  class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                  >Your Personal Email</label
                >
                <input
                  type="email"
                  name="email"
                  id="${emailId}"
                  class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white"
                  readOnly
                  disabled
                  value="${user.email}"
                  placeholder="youremail@gmail.com"
                  inputmode="email"
                  required
                />
              </div>
              <div>
                <label
                  for="${phoneId}"
                  class="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                  >Your Contact Number</label
                >
                <input
                type="tel"
                maxlength="13"
                name="phoneNumber"
                 pattern="^(09|\\+639)[0-9]{9}$"
                id="${phoneId}"
                value="${user.phoneNumber}"
                placeholder="+63919666795"
                class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white"
                title="Phone number must start with 09 or +639 and be followed by exactly 9 digits (e.g., +63919666795)"
                required
                />


              </div>
              <div class="modal-body">
                <p class="text-lg font-semibold text-gray-900 dark:text-white">
                  Upload a Resume
                </p>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  Attach your Resume Below
                </p>
                <input
                type="file"
                name="resume"
                id="${resumeId}"
                accept=".pdf,.doc,.docx"
                class="sr-only"
                aria-hidden="true"
                required
                />
                <label
                  for="${resumeId}"
                  id="drop-area"
                  class="mt-5 bg-transparent p-12 w-full flex flex-col items-center border-2 border-dashed border-gray-400 hover:border hover:border-black focus:border-black transition-all duration-300 ease-in-out hover:cursor-pointer"
                >
                  <span
                    class="block w-9 h-9 mb-4 text-green-500 transition-transform duration-300 transform hover:scale-150"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      xmlns:xlink="http://www.w3.org/1999/xlink"
                      width="35"
                      height="35"
                      viewBox="0 0 340.531 419.116"
                    >
                      <g id="files-new" clip-path="url(#clip-files-new)">
                        <path
                          id="Union_2"
                          data-name="Union 2"
                          d="M-2904.708-8.885A39.292,39.292,0,0,1-2944-48.177V-388.708A39.292,39.292,0,0,1-2904.708-428h209.558a13.1,13.1,0,0,1,9.3,3.8l78.584,78.584a13.1,13.1,0,0,1,3.8,9.3V-48.177a39.292,39.292,0,0,1-39.292,39.292Zm-13.1-379.823V-48.177a13.1,13.1,0,0,0,13.1,13.1h261.947a13.1,13.1,0,0,0,13.1-13.1V-323.221h-52.39a26.2,26.2,0,0,1-26.194-26.195v-52.39h-196.46A13.1,13.1,0,0,0-2917.805-388.708Zm146.5,241.621a14.269,14.269,0,0,1-7.883-12.758v-19.113h-68.841c-7.869,0-7.87-47.619,0-47.619h68.842v-18.8a14.271,14.271,0,0,1,7.882-12.758,14.239,14.239,0,0,1,14.925,1.354l57.019,42.764c.242.185.328.485.555.671a13.9,13.9,0,0,1,2.751,3.292,14.57,14.57,0,0,1,.984,1.454,14.114,14.114,0,0,1,1.411,5.987,14.006,14.006,0,0,1-1.411,5.973,14.653,14.653,0,0,1-.984,1.468,13.9,13.9,0,0,1-2.751,3.293c-.228.2-.313.485-.555.671l-57.019,42.764a14.26,14.26,0,0,1-8.558,2.847A14.326,14.326,0,0,1-2771.3-147.087Z"
                          transform="translate(2944 428)"
                          fill="currentColor"
                        ></path>
                      </g>
                    </svg>
                  </span>
                  <span
                    class="block mt-4 font-semibold text-gray-900 dark:text-white text-center"
                     id="file-upload-text"
                    >Drag file(s) here to upload.</span
                  >
                  <span
                    class="block text-sm text-gray-600 dark:text-gray-400 mt-1 text-center"
                  >
                    Alternatively, you can select a file by <br /><strong
                      class="font-extrabold text-lg text-green-500"
                      >clicking here</strong
                    >
                  </span>
                </label>
              </div>
              <div class="flex justify-center mt-4">
                <button
                  class="flex items-center justify-center px-6 py-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-700 shadow-lg transform transition-transform hover:scale-105"
                >
                  <span class="mr-2">Submit Application</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    class="transform -rotate-45"
                  >
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
  `;

  // Insert the HTML into the modal content and show the modal
  modalContent.innerHTML = applyForJobHTML;
  modal.classList.remove("hidden");

  const dropArea = document.getElementById("drop-area");
  const fileInput = document.getElementById(resumeId);
  const fileUploadText = document.getElementById("file-upload-text");

  function displayFileName(file) {
    fileUploadText.textContent = `File Selected: ${file.name}`;
  }
  // Drag and drop handlers
  dropArea.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropArea.classList.add("border-green-500");
  });

  dropArea.addEventListener("dragleave", () => {
    dropArea.classList.remove("border-green-500");
  });

  // Updated event listeners
  dropArea.addEventListener("drop", (event) => {
    event.preventDefault();
    dropArea.classList.remove("border-green-500");

    const file = event.dataTransfer.files[0];
    if (validateFile(file)) {
      fileInput.files = event.dataTransfer.files;
      displayFileName(file);
    } else {
      showModal("Please upload a PDF or Word document.", "error");
    }
  });

  // Update file name on input change
  fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file && validateFile(file)) {
      displayFileName(file);
    } else {
      showModal("Please upload a PDF or Word document.", "error");
      fileInput.value = ""; // Clear invalid file input
    }
  });

  // Form submission with file validation
  document.getElementById(formId).addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById(emailId).value;
    const phoneNumber = document.getElementById(phoneId).value;
    const name = document.getElementById(nameId).value;
    const resumeFile = fileInput.files[0];

    if (resumeFile && validateFile(resumeFile)) {
      const jobApplicationObject = {
        documentID: id,
        name: name,
        email: email,
        phoneNumber: phoneNumber,
        role: job.role,
        branch: job.branch,
        category: job.category,
        jobType: job.jobType,
      };

      submitFormToServer(jobApplicationObject, user, resumeFile);
    } else {
      showModal(
        "Please upload a valid resume (PDF or Word document).",
        "error"
      );
    }
  });
}
