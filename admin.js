
// ==========================================
// 1. AUTHENTICATION CHECK
// ==========================================

const adminToken = sessionStorage.getItem("adminToken");

if (!adminToken) {
    window.location.href = "login.html";
}

const API_URL = "https://garv-arora-portfolio.onrender.com";


// ==========================================
// 2. AUTHENTICATED FETCH FUNCTION
// ==========================================

async function authenticatedFetch(url, options = {}) {

    const token = sessionStorage.getItem("adminToken");

    if (!token) {
        window.location.href = "login.html";
        throw new Error("Authentication required");
    }

    const response = await fetch(url, {
        ...options,

        headers: {
            ...options.headers,
            "Authorization": `Bearer ${token}`
        }
    });

    if (response.status === 401) {

        sessionStorage.removeItem("adminToken");

        alert("Your session has expired. Please log in again.");

        window.location.href = "login.html";

        throw new Error("Session expired");
    }

    return response;
}


// ==========================================
// 3. GET HTML ELEMENTS
// ==========================================

const totalMessagesElement =
    document.getElementById("total-messages");

const messagesContainer =
    document.getElementById("messages-container");

const searchInput =
    document.getElementById("search-input");

const subjectFilter =
    document.getElementById("subject-filter");

const sortOrder =
    document.getElementById("sort-order");

const logoutButton =
    document.getElementById("logout-button");


// ==========================================
// 4. STORE ALL CONTACT MESSAGES
// ==========================================

let allMessages = [];


// ==========================================
// 5. LOAD MESSAGES FROM BACKEND
// ==========================================

async function loadMessages() {

    try {

        const response = await authenticatedFetch(
            `${API_URL}/contacts`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch messages");
        }

        const data = await response.json();

        // Store messages in our array
        allMessages = data.contacts;

        // Update total message count
        totalMessagesElement.textContent = data.total;

        // Generate subject filter options
        updateSubjectFilter();

        // Display messages
        renderMessages();

    } catch (error) {

        console.error("Error:", error);

        if (error.message !== "Session expired" &&
            error.message !== "Authentication required") {

            messagesContainer.textContent =
                "Unable to load messages. Check your backend.";
        }

    }

}


// ==========================================
// 6. GENERATE SUBJECT FILTER OPTIONS
// ==========================================

function updateSubjectFilter() {

    const previousSubject = subjectFilter.value;

    // Find unique subjects
    const subjects = [
        ...new Set(
            allMessages.map(contact => contact.subject)
        )
    ];

    // Clear existing options
    subjectFilter.innerHTML = "";

    // Add default option
    const defaultOption = document.createElement("option");

    defaultOption.value = "all";
    defaultOption.textContent = "All Subjects";

    subjectFilter.appendChild(defaultOption);

    // Add unique subjects
    subjects.forEach(subject => {

        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        subjectFilter.appendChild(option);

    });

    // Preserve previous selection
    if (subjects.includes(previousSubject)) {
        subjectFilter.value = previousSubject;
    }

}


// ==========================================
// 7. SEARCH, FILTER AND SORT MESSAGES
// ==========================================

function renderMessages() {

    // Read search input
    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    // Read selected subject
    const selectedSubject = subjectFilter.value;

    // Read selected sorting order
    const selectedSort = sortOrder.value;

    // Create a copy of all messages
    let displayedMessages = [...allMessages];

    // SEARCH BY NAME OR EMAIL
    if (searchText !== "") {

        displayedMessages = displayedMessages.filter(contact => {

            return (
                contact.name.toLowerCase().includes(searchText) ||
                contact.email.toLowerCase().includes(searchText)
            );

        });

    }

    // FILTER BY SUBJECT
    if (selectedSubject !== "all") {

        displayedMessages = displayedMessages.filter(contact => {

            return contact.subject === selectedSubject;

        });

    }

    // SORT BY DATE
    displayedMessages.sort((a, b) => {

        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();

        if (selectedSort === "newest") {
            return dateB - dateA;
        }

        return dateA - dateB;

    });

    // Clear previous messages
    messagesContainer.innerHTML = "";

    // No matching messages
    if (displayedMessages.length === 0) {

        messagesContainer.textContent =
            "No matching contact messages found.";

        return;

    }

    // DISPLAY EACH MESSAGE
    displayedMessages.forEach(contact => {

        const messageCard = document.createElement("div");

        messageCard.className = "message-card";


        // Name
        const name = document.createElement("h3");

        name.textContent = contact.name;


        // Email
        const email = document.createElement("p");

        email.textContent = "Email: " + contact.email;


        // Subject
        const subject = document.createElement("p");

        subject.textContent = "Subject: " + contact.subject;


        // Message
        const message = document.createElement("p");

        message.textContent = "Message: " + contact.message;


        // Date
        const date = document.createElement("p");

        date.textContent = "Received: " +
            new Date(contact.created_at).toLocaleString();


        // EDIT BUTTON
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {

            editMessage(contact);

        });


        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {

            deleteMessage(contact.id);

        });


        // ADD ELEMENTS TO MESSAGE CARD
        messageCard.appendChild(name);

        messageCard.appendChild(email);

        messageCard.appendChild(subject);

        messageCard.appendChild(message);

        messageCard.appendChild(date);

        messageCard.appendChild(editButton);

        messageCard.appendChild(deleteButton);


        // ADD CARD TO PAGE
        messagesContainer.appendChild(messageCard);

    });

}


// ==========================================
// 8. SEARCH EVENT
// ==========================================

searchInput.addEventListener("input", function() {

    renderMessages();

});


// ==========================================
// 9. SUBJECT FILTER EVENT
// ==========================================

subjectFilter.addEventListener("change", function() {

    renderMessages();

});


// ==========================================
// 10. SORT EVENT
// ==========================================

sortOrder.addEventListener("change", function() {

    renderMessages();

});


// ==========================================
// 11. DELETE MESSAGE
// ==========================================

async function deleteMessage(contactId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this message?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await authenticatedFetch(
            `${API_URL}/contacts/${contactId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete message");
        }

        alert("Message deleted successfully!");

        // Reload messages from backend
        await loadMessages();

    } catch (error) {

        console.error("Delete error:", error);

        if (error.message !== "Session expired") {
            alert(error.message);
        }

    }

}


// ==========================================
// 12. EDIT MESSAGE
// ==========================================

// EDIT MESSAGE USING MODAL

let editingContactId = null;

function editMessage(contact) {

    editingContactId = contact.id;

    document.getElementById("edit-name").value = contact.name;
    document.getElementById("edit-email").value = contact.email;
    document.getElementById("edit-subject").value = contact.subject;
    document.getElementById("edit-message").value = contact.message;

    document.getElementById("edit-status").textContent = "";

    document.getElementById("edit-modal").hidden = false;

    document.body.style.overflow = "hidden";

    document.getElementById("edit-name").focus();
}


// CLOSE EDIT MODAL

function closeEditModal() {

    document.getElementById("edit-modal").hidden = true;

    document.body.style.overflow = "auto";

    editingContactId = null;

}


// CANCEL BUTTON

document.getElementById("cancel-edit").addEventListener("click", () => {

    closeEditModal();

});


// CLOSE WHEN CLICKING OUTSIDE THE FORM

document.getElementById("edit-modal").addEventListener("click", (event) => {

    if (event.target.id === "edit-modal") {
        closeEditModal();
    }

});


// SAVE UPDATED MESSAGE

document.getElementById("edit-form").addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!editingContactId) {
        return;
    }

    const updatedContact = {

        name: document.getElementById("edit-name").value.trim(),

        email: document.getElementById("edit-email").value.trim(),

        subject: document.getElementById("edit-subject").value.trim(),

        message: document.getElementById("edit-message").value.trim()

    };

    const statusElement = document.getElementById("edit-status");
    const saveButton = document.querySelector(".save-button");

    statusElement.style.color = "#2563eb";
    statusElement.textContent = "Saving changes...";

    saveButton.disabled = true;

    try {

        const response = await authenticatedFetch(
            `${API_URL}/contacts/${editingContactId}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(updatedContact)
            }
        );

        if (!response.ok) {

            const errorData = await response.json();

            throw new Error(errorData.detail || "Unable to update message");

        }

        closeEditModal();

        await loadMessages();

        alert("Message updated successfully!");

    } catch (error) {

        console.error("Update error:", error);

        if (error.message !== "Session expired" &&
            error.message !== "Authentication required") {

            statusElement.style.color = "#dc2626";
            statusElement.textContent = error.message;

        }

    } finally {

        saveButton.disabled = false;

    }

});

    try {

        const response = await authenticatedFetch(
            `${API_URL}/contacts/${contact.id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(updatedContact)
            }
        );

        if (!response.ok) {

            const errorData = await response.json();

            throw new Error(
                errorData.detail || "Update failed"
            );

        }

        alert("Message updated successfully!");

        // Reload messages from backend
        await loadMessages();

    } catch (error) {

        console.error("Update error:", error);

        if (error.message !== "Session expired") {
            alert(error.message);
        }

    }

}


// ==========================================
// 13. LOGOUT
// ==========================================

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        sessionStorage.removeItem("adminToken");

        alert("You have been logged out successfully!");

        window.location.href = "login.html";

    });

}


// ==========================================
// 14. LOAD MESSAGES WHEN PAGE OPENS
// ==========================================

loadMessages();
