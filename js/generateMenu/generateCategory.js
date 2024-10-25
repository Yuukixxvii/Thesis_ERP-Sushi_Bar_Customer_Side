import { generateListItems } from "./generateMenu.js"; // Adjust the path accordingly
import {
    collection,
    onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";

const categoriesRef = collection(db, "category");

// Fetching categories and rendering links
onSnapshot(categoriesRef, (snapshot) => {
    const categoryNav = document.getElementById("categoryNav");
    categoryNav.innerHTML = ""; // Clear existing links

    snapshot.forEach(doc => {
        const data = doc.data();
        const categoryName = data.categoryName;
        const categoryImageURL = data.categoryImageURL;

        // Generate an ID by removing spaces
        const categoryId = categoryName.replace(/\s+/g, ''); // Removes spaces

        // Create the category link
        const categoryLink = document.createElement("a");
        categoryLink.href = `#${categoryId}`;
        categoryLink.className = "category-link flex flex-col items-center justify-center text-gray-600 border-b-2 pb-2 px-4 hover:text-yellow-500 hover:border-yellow-500";

        // Add an onclick event to call generateListItems with the category name
        categoryLink.onclick = (event) => {
            event.preventDefault(); // Prevent default link behavior

            console.log("Active Category:", categoryName); // Optional: Log to console

            // Clear the existing content in the menuContainer before loading new items
            const menuContainer = document.getElementById("menuContainer");
            menuContainer.innerHTML = ""; 

            // Call generateListItems with the category name
            generateListItems(categoryName);
        };

        // Set the inner HTML of the link with an image and name
        categoryLink.innerHTML = `
            <div class="relative overflow-hidden" style="width: 100px; height: 100px;">
                <img src="${categoryImageURL}" alt="${categoryName}" 
                     class="w-full h-full object-cover" style="max-width: 100px; max-height: 100px;">
            </div>
            <span class="mt-1">${categoryName}</span>
        `;

        // Append the new category link to the category navigation
        categoryNav.appendChild(categoryLink);
    });
});
