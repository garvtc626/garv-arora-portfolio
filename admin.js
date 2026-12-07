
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

// Modal elements
const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-form");
const cancelEditButton = document.getElementById("cancel-edit");

const editName = document.getElementById("edit-name");
const editEmail = document.getElementById("edit-email");
const editSubject = document.getElementById("edit-subject");
const editMessage = document.getElementById("edit-message");

const editStatus = document.getElementById("edit-status");
const saveButton = document.querySelector(".save-button");


// ==========================================
// 4. STORE ALL CONTACT MESSAGES
// ==========================================

let allMessages = [];
let editingContactId = null;


// ==========================================
// 5. LOAD MESSAGES FROM BACKEND
// ==========================================

async function loadMessages() {

    try {

        messagesContainer.textContent = "Loading messages...";

        const response = await authenticatedFetch(
            `${API_URL}/contacts`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch messages");
        }

        const data = await response.json();

        allMessages = data.contacts || [];

        totalMessagesElement.textContent = data.total ?? allMessages.length;

        updateSubjectFilter();

        renderMessages();

    } catch (error) {

        console.error("Error loading messages:", error);

        if (
            error.message !== "Session expired" &&
            error.message !== "Authentication required"
        ) {
            messagesContainer.textContent =
                "Unable to load messages. Please try again later.";
        }
    }
}


// ==========================================
// 6. GENERATE SUBJECT FILTER OPTIONS
// ==========================================

function updateSubjectFilter() {

    const previousSubject = subjectFilter.value;

    const subjects = [
        ...new Set(
            allMessages.map(contact => contact.subject)
        )
    ];

    subjectFilter.innerHTML = "";

    const defaultOption = document.createElement("option");

    defaultOption.value = "all";
    defaultOption.textContent = "All Subjects";

    subjectFilter.appendChild(defaultOption);

    subjects.forEach(subject => {

        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        subjectFilter.appendChild(option);

    });

    if (subjects.includes(previousSubject)) {
        subjectFilter.value = previousSubject;
    }
}


// ==========================================
// 7. SEARCH, FILTER AND SORT MESSAGES
// ==========================================

function renderMessages() {

    const searchText = searchInput.value.trim().toLowerCase();

    const selectedSubject = subjectFilter.value;

    const selectedSort = sortOrder.value;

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


    // CLEAR PREVIOUS MESSAGES

    messagesContainer.innerHTML = "";


    // CHECK IF MESSAGES EXIST

    if (displayedMessages.length === 0) {

        messagesContainer.textContent =
            "No matching contact messages found.";

        return;

    }


    // DISPLAY EACH MESSAGE

    displayedMessages.forEach(contact => {

        const messageCard = document.createElement("div");

        messageCard.className = "message-card";


        // NAME

        const name = document.createElement("h3");

        name.textContent = contact.name;


        // EMAIL

        const email = document.createElement("p");

        email.textContent = "Email: " + contact.email;


        // SUBJECT

        const subject = document.createElement("p");

        subject.textContent = "Subject: " + contact.subject;


        // MESSAGE

        const message = document.createElement("p");

        message.textContent = "Message: " + contact.message;


        // DATE

        const date = document.createElement("p");

        date.textContent =
            "Received: " +
            new Date(contact.created_at).toLocaleString();


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {

            editContact(contact);

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {

            deleteMessage(contact.id);

        });


        // ADD ELEMENTS TO CARD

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

searchInput.addEventListener("input", () => {

    renderMessages();

});


// ==========================================
// 9. SUBJECT FILTER EVENT
// ==========================================

subjectFilter.addEventListener("change", () => {

    renderMessages();

});


// ==========================================
// 10. SORT EVENT
// ==========================================

sortOrder.addEventListener("change", () => {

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

        await loadMessages();

    } catch (error) {

        console.error("Delete error:", error);

        if (
            error.message !== "Session expired" &&
            error.message !== "Authentication required"
        ) {
            alert(error.message);
        }

    }

}


// ==========================================
// 12. OPEN EDIT MODAL
// ==========================================

function editContact(contact) {

    editingContactId = contact.id;

    editName.value = contact.name;
    editEmail.value = contact.email;
    editSubject.value = contact.subject;
    editMessage.value = contact.message;

    editStatus.textContent = "";

    editModal.hidden = false;

    document.body.style.overflow = "hidden";

    editName.focus();

}


// ==========================================
// 13. CLOSE EDIT MODAL
// ==========================================

function closeEditModal() {

    editModal.hidden = true;

    document.body.style.overflow = "auto";

    editingContactId = null;

}


// CANCEL BUTTON

cancelEditButton.addEventListener("click", () => {

    closeEditModal();

});


// CLOSE WHEN CLICKING OUTSIDE THE MODAL

editModal.addEventListener("click", (event) => {

    if (event.target === editModal) {

        closeEditModal();

    }

});


// ==========================================
// 14. SAVE UPDATED MESSAGE
// ==========================================

editForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!editingContactId) {
        return;
    }

    const updatedContact = {

        name: editName.value.trim(),

        email: editEmail.value.trim(),

        subject: editSubject.value.trim(),

        message: editMessage.value.trim()

    };

    editStatus.style.color = "#2563eb";

    editStatus.textContent = "Saving changes...";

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

            throw new Error(
                errorData.detail || "Unable to update message"
            );

        }

        closeEditModal();

        await loadMessages();

        alert("Message updated successfully!");

    } catch (error) {

        console.error("Update error:", error);

        if (
            error.message !== "Session expired" &&
            error.message !== "Authentication required"
        ) {

            editStatus.style.color = "#dc2626";

            editStatus.textContent = error.message;

        }

    } finally {

        saveButton.disabled = false;

    }

});


// ==========================================
// 15. LOGOUT
// ==========================================

logoutButton.addEventListener("click", () => {

    sessionStorage.removeItem("adminToken");

    alert("You have been logged out successfully!");

    window.location.href = "login.html";

});


// ==========================================
// 16. LOAD MESSAGES WHEN PAGE OPENS
// ==========================================

loadMessages();
