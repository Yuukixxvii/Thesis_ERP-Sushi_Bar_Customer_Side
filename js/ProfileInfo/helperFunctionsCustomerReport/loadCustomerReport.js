import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  startAfter,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db, auth } from "../../firebaseconfig.js";
import { openViewResponseModal } from "./openViewResponseModal.js";

export function fetchCustomerReports(
  user,
  lastVisible,
  searchTerm = "",
  pageSize = 5
) {
  const reportsTbody = document.getElementById("reports-tbody");
  const previousButton = document.getElementById("previous-page");
  const nextButton = document.getElementById("next-page");

  console.log(pageSize);

  try {
    const reportsRef = collection(db, "reports");
    let reportsQuery;

    // If there's a search term, update the query accordingly
    if (searchTerm) {
      reportsQuery = query(
        reportsRef,
        where("customerID", "==", user.uid),
        orderBy("createdAt", "desc"),
        limit(pageSize)
      );
    } else {
      reportsQuery = query(
        reportsRef,
        where("customerID", "==", user.uid),
        orderBy("createdAt", "desc"),
        limit(pageSize)
      );
    }

    // Set up real-time listener for the reports collection
    onSnapshot(reportsQuery, (snapshot) => {
      const reports = [];

      // Store last visible report for pagination
      const lastVisible = snapshot.docs[snapshot.docs.length - 1];

      snapshot.forEach((doc) => {
        const reportData = doc.data();
        reports.push({
          id: doc.id,
          ticketID: reportData.ticketID,
          status: reportData.status,
          reportSubject: reportData.reportSubject,
          reportCategory: reportData.reportCategory,
          reportDescription: reportData.reportDescription,
          submittedAt: reportData.createdAt
            ? reportData.createdAt.toDate().toLocaleString()
            : "Unknown",
        });
      });

      // Clear previous table content
      reportsTbody.innerHTML = "";

      // Populate the table with fetched reports
      if (reports.length > 0) {
        reports.forEach((report) => {
          const row = document.createElement("tr");
          row.className =
            "hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer";

          row.innerHTML = `
                    <td class="py-3.5 px-4 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 mr-2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                        </svg>
                        <strong>${report.ticketID || "N/A"}</strong>
                    </td>
                    <td class="px-12 py-3.5 text-gray-600">${
                      report.reportSubject || "N/A"
                    }</td>
                     <td class="px-12 py-3.5 text-gray-600">${
                       report.reportCategory || "N/A"
                     }</td>
                      <td class="px-12 py-3.5 text-gray-600">${
                        report.status || "N/A"
                      }</td>
                    <td class="px-4 py-3.5">
                        <button class="text-blue-500 hover:underline" onclick="openReportModal( '${
                          report.ticketID
                        }', '${report.reportDescription}', '${
            report.submittedAt
          }')">View</button>
                    </td>
                     <td class="px-4 py-3.5">
                        <button class="response-button text-blue-500 hover:underline">View Response</button>
                    </td>
                `;

          reportsTbody.appendChild(row);
          row
            .querySelector(".response-button")
            .addEventListener("click", () => {
              openViewResponseModal(report.ticketID, report.submittedAt, user);
            });
        });
      } else {
        reportsTbody.innerHTML =
          '<tr><td colspan="3" class="text-center py-4">No reports found</td></tr>';
      }

      // Update pagination buttons
      previousButton.disabled = snapshot.empty || reports.length < pageSize;
      nextButton.disabled = snapshot.empty || reports.length < pageSize;
    });
  } catch (error) {
    console.error("Error fetching reports:", error);
    reportsTbody.innerHTML =
      '<tr><td colspan="3" class="text-center py-4">Failed to load reports</td></tr>';
  }
}
