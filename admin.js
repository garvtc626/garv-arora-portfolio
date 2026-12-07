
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
// 4. STORE CONTACT MESSAGES
// ==========================================

let allMessages = [];

let editingContactId = null;


// ==========================================
// 5. LOAD MESSAGES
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

        allMessages = Array.isArray(data.contacts)
            ? data.contacts
            : [];

        totalMessagesElement.textContent =
            data.total ?? allMessages.length;

        updateSubjectFilter();

        renderMessages();

    } catch (error) {

        console.error("Loading error:", error);

        if (
            error.message !== "Session expired" &&
            error.message !== "Authentication required"
        ) {
            messagesContainer.textContent =
                "Unable to load messages. Please try again.";
        }
    }
}


// ==========================================
// 6. GENERATE SUBJECT FILTER OPTIONS
// ==========================================

function updateSubjectFilter() {

    if (!subjectFilter) return;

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
// 7. SEARCH, FILTER AND SORT
// ==========================================

function renderMessages() {

    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const selectedSubject = subjectFilter
        ? subjectFilter.value
        : "all";

    const selectedSort = sortOrder
        ? sortOrder.value
        : "newest";

    let displayedMessages = [...allMessages];


    // SEARCH BY NAME OR EMAIL

    if (searchText !== "") {

        displayedMessages = displayedMessages.filter(contact => {

            return (
                (contact.name || "").toLowerCase().includes(searchText) ||
                (contact.email || "").toLowerCase().includes(searchText)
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

        if (selectedSort === "oldest") {
            return dateA - dateB;
        }

        return dateB - dateA;

    });


    // CLEAR OLD MESSAGES

    messagesContainer.innerHTML = "";


    // NO MATCHING MESSAGES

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

        const receivedDate = new Date(contact.created_at);

        date.textContent = "Received: " +
            (Number.isNaN(receivedDate.getTime())
                ? "Unknown"
                : receivedDate.toLocaleString());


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

if (searchInput) {

    searchInput.addEventListener("input", () => {

        renderMessages();

    });

}


// ==========================================
// 9. SUBJECT FILTER EVENT
// ==========================================

if (subjectFilter) {

    subjectFilter.addEventListener("change", () => {

        renderMessages();

    });

}


// ==========================================
// 10. SORT EVENT
// ==========================================

if (sortOrder) {

    sortOrder.addEventListener("change", () => {

        renderMessages();

    });

}


// ==========================================
// 11. DELETE MESSAGE
// ==========================================

async function deleteMessage(contactId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this message?"
    );

    if (!confirmDelete) return;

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
// 12. EDIT MESSAGE
// ==========================================

function editMessage(contact) {

    const editModal = document.getElementById("edit-modal");

    const editForm = document.getElementById("edit-form");

    // IF MODAL HTML EXISTS, USE MODAL

    if (
        editModal &&
        editForm &&
        document.getElementById("edit-name") &&
        document.getElementById("edit-email") &&
        document.getElementById("edit-subject") &&
        document.getElementById("edit-message")
    ) {

        editingContactId = contact.id;

        document.getElementById("edit-name").value = contact.name;
        document.getElementById("edit-email").value = contact.email;
        document.getElementById("edit-subject").value = contact.subject;
        document.getElementById("edit-message").value = contact.message;

        document.getElementById("edit-status").textContent = "";

        editModal.hidden = false;

        document.body.style.overflow = "hidden";

        document.getElementById("edit-name").focus();

        return;
    }


    // FALLBACK: USE PROMPTS IF MODAL HTML IS NOT PRESENT

    editMessageWithPrompts(contact);

}


// ==========================================
// 13. EDIT USING PROMPTS
// ==========================================

async function editMessageWithPrompts(contact) {

    const newName = prompt("Enter name:", contact.name);

    if (newName === null) return;

    const newEmail = prompt("Enter email:", contact.email);

    if (newEmail === null) return;

    const newSubject = prompt("Enter subject:", contact.subject);

    if (newSubject === null) return;

    const newMessage = prompt("Enter message:", contact.message);

    if (newMessage === null) return;

    const updatedContact = {

        name: newName.trim(),
        email: newEmail.trim(),
        subject: newSubject.trim(),
        message: newMessage.trim()

    };

    await saveContactChanges(contact.id, updatedContact);

}


// ==========================================
// 14. CLOSE EDIT MODAL
// ==========================================

function closeEditModal() {

    const editModal = document.getElementById("edit-modal");

    if (!editModal) return;

    editModal.hidden = true;

    document.body.style.overflow = "auto";

    editingContactId = null;

}


// ==========================================
// 15. CANCEL EDIT
// ==========================================

const cancelEditButton =
    document.getElementById("cancel-edit");

if (cancelEditButton) {

    cancelEditButton.addEventListener("click", () => {

        closeEditModal();

    });

}


// ==========================================
// 16. CLOSE MODAL WHEN CLICKING OUTSIDE
// ==========================================

const editModal =
    document.getElementById("edit-modal");

if (editModal) {

    editModal.addEventListener("click", event => {

        if (event.target.id === "edit-modal") {

            closeEditModal();

        }

    });

}


// ==========================================
// 17. SAVE EDITED MESSAGE
// ==========================================

async function saveContactChanges(contactId, updatedContact) {

    try {

        const response = await authenticatedFetch(
            `${API_URL}/contacts/${contactId}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(updatedContact)
            }
        );

        if (!response.ok) {

            let errorMessage = "Unable to update message";

            try {

                const errorData = await response.json();

                errorMessage = errorData.detail || errorMessage;

            } catch {
                // Keep the default error message.
            }

            throw new Error(errorMessage);

        }

        await loadMessages();

        alert("Message updated successfully!");

        return true;

    } catch (error) {

        console.error("Update error:", error);

        if (
            error.message !== "Session expired" &&
            error.message !== "Authentication required"
        ) {
            alert(error.message);
        }

        return false;
    }
}


// ==========================================
// 18. EDIT FORM SUBMISSION
// ==========================================

const editForm =
    document.getElementById("edit-form");

if (editForm) {

    editForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!editingContactId) return;

        const updatedContact = {

            name: document.getElementById("edit-name").value.trim(),

            email: document.getElementById("edit-email").value.trim(),

            subject: document.getElementById("edit-subject").value.trim(),

            message: document.getElementById("edit-message").value.trim()

        };

        const statusElement =
            document.getElementById("edit-status");

        const saveButton =
            editForm.querySelector(".save-button");

        if (statusElement) {

            statusElement.style.color = "#2563eb";

            statusElement.textContent = "Saving changes...";

        }

        if (saveButton) {
            saveButton.disabled = true;
        }

        try {

            const success = await saveContactChanges(
                editingContactId,
                updatedContact
            );

            if (success) {
                closeEditModal();
            }

        } finally {

            if (saveButton) {
                saveButton.disabled = false;
            }

        }

    });

}


// ==========================================
// 19. LOGOUT
// ==========================================

if (logoutButton) {

    logoutButton.addEventListener("click", () => {

        sessionStorage.removeItem("adminToken");

        alert("You have been logged out successfully!");

        window.location.href = "login.html";

    });

}


// ==========================================
// 20. LOAD MESSAGES WHEN PAGE OPENS
// ==========================================

if (adminToken) {

    loadMessages();

}
