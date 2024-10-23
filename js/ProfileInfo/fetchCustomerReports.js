import { collection, getDocs, query, where, orderBy, limit, startAfter } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db, auth } from "../firebaseconfig.js";

let lastVisible = null; // To track pagination
let currentSearchTerm = ''; // To hold the current search term

// Function to fetch customer reports with pagination and search
export async function fetchCustomerReports(userID, searchTerm = '', pageSize = 5) {
    const reportsTbody = document.getElementById("reports-tbody");
    const previousButton = document.getElementById("previous-page");
    const nextButton = document.getElementById("next-page");

    try {
        const reportsRef = collection(db, "reports");
        let reportsQuery;

        // If there's a search term, update the query accordingly
        if (searchTerm) {
            reportsQuery = query(
                reportsRef,
                where("userId", "==", userID),
                where("referenceNumber", ">=", searchTerm), // Modify this according to your needs
                orderBy("referenceNumber"),
                limit(pageSize)
            );
        } else {
            reportsQuery = query(
                reportsRef,
                where("userId", "==", userID),
                orderBy("submittedAt"), // Ensure this field is indexed
                limit(pageSize)
            );
        }

        const reportsSnapshot = await getDocs(reportsQuery);
        const reports = [];

        // Store last visible report for pagination
        lastVisible = reportsSnapshot.docs[reportsSnapshot.docs.length - 1];

        reportsSnapshot.forEach((doc) => {
            const reportData = doc.data();
            reports.push({
                id: doc.id,
                referenceNumber: reportData.referenceNumber,
                reportType: reportData.reportType,
                reportDescription: reportData.reportDescription,
                submittedAt: reportData.submittedAt ? reportData.submittedAt.toDate().toLocaleString() : "Unknown",
            });
        });

        // Clear previous table content
        reportsTbody.innerHTML = '';

        // Populate the table with fetched reports
        if (reports.length > 0) {
            reports.forEach((report) => {
                const row = document.createElement("tr");
                row.className = "hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer";

                row.innerHTML = `
                    <td class="py-3.5 px-4 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 mr-2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                        </svg>
                        <strong>${report.referenceNumber || 'N/A'}</strong>
                    </td>
                    <td class="px-12 py-3.5 text-gray-600">${report.reportType || 'N/A'}</td>
                    <td class="px-4 py-3.5">
                        <button class="text-blue-500 hover:underline" onclick="openReportModal('${report.reportType}', '${report.reportDescription}', '${report.submittedAt}')">View</button>
                    </td>
                `;

                reportsTbody.appendChild(row);
            });
        } else {
            reportsTbody.innerHTML = '<tr><td colspan="3" class="text-center py-4">No reports found</td></tr>';
        }

        // Update pagination buttons
        previousButton.disabled = reportsSnapshot.empty || reports.length < pageSize;
        nextButton.disabled = reportsSnapshot.empty || reports.length < pageSize;

    } catch (error) {
        console.error("Error fetching reports:", error);
        reportsTbody.innerHTML = '<tr><td colspan="3" class="text-center py-4">Failed to load reports</td></tr>';
    }
}

// Function to handle search input
document.getElementById("search-input").addEventListener("input", (event) => {
    currentSearchTerm = event.target.value;
    lastVisible = null; // Reset lastVisible for new search
    fetchCustomerReports(auth.currentUser.uid, currentSearchTerm);
});


// Function for pagination
document.getElementById("next-page").addEventListener("click", () => {
    if (lastVisible) {
        fetchCustomerReports(auth.currentUser.uid, currentSearchTerm, lastVisible);
    }
});

document.getElementById("previous-page").addEventListener("click", () => {
    // Logic to fetch previous reports (you may need to implement a mechanism to store previous pages)
});

// Function to open the report modal
window.openReportModal = function (reportType, reportDescription, submittedAt) {
    // Ensure these IDs match those in the HTML
    document.getElementById("modal-title").innerText = reportType; // Ensure ID matches
    document.getElementById("modal-report-description").innerHTML = `<strong>Report Description:</strong> ${reportDescription}`; // Bold description
    document.getElementById("modal-report-submitted-at").innerHTML = `<strong>Submitted at:</strong> ${submittedAt}`; // Bold submission time

    const modal = document.getElementById("report-modal");
    modal.classList.remove("hidden");
    modal.classList.remove("opacity-0"); // Ensure it's visible
    modal.classList.add("animate-fadeIn"); // Add animation class

    // Ensure close button works
    document.getElementById("closemodal").onclick = function () {
        closeModal(modal);
    };
};

// Function to close the modal
function closeModal(modal) {
    modal.classList.add("hidden");
    modal.classList.add("opacity-0"); // Optionally add opacity for fade-out effect
}

// Optional: If you want to close the modal when clicking outside of it
window.onclick = function (event) {
    const modal = document.getElementById("report-modal");
    if (event.target === modal) {
        closeModal(modal);
    }
};

// Call the function to fetch reports when the DOM is ready
window.addEventListener("DOMContentLoaded", () => {
    const user = auth.currentUser;
    if (user) {
        fetchCustomerReports(user.uid);
    } else {
        auth.onAuthStateChanged((authUser) => {
            if (authUser) {
                fetchCustomerReports(authUser.uid);
            }
        });
    }
});
