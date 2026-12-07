
function showMessage() {
    alert("Welcome to my portfolio, Garv!");
}


// STEP 1: Get HTML elements

const skillsContainer = document.getElementById("skillsContainer");

const newSkillInput = document.getElementById("newSkillInput");

const addSkillBtn = document.getElementById("addSkillBtn");


// STEP 2: Create default skills

const defaultSkills = [
    "Python",
    "Java",
    "C++",
    "HTML",
    "CSS",
    "JavaScript"
];


// STEP 3: Retrieve saved skills from Local Storage

const savedSkills = localStorage.getItem("portfolioSkills");

let skills = savedSkills
    ? JSON.parse(savedSkills)
    : [...defaultSkills];


// STEP 4: Function to save skills

function saveSkills() {

    localStorage.setItem(
        "portfolioSkills",
        JSON.stringify(skills)
    );

}



function displaySkills() {

    skillsContainer.innerHTML = "";

    skills.forEach(function(skill, index) {

        // Create skill card
        const skillCard = document.createElement("div");

        skillCard.className = "skill-card";

        // Create skill name
        const skillName = document.createElement("span");

        skillName.textContent = skill;

        // Create Edit button
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";

        editBtn.className = "edit-skill";

        // Edit skill when clicked
        editBtn.addEventListener("click", function() {

            const updatedSkill = prompt("Enter updated skill:", skill);

            if (updatedSkill === null) {
                return;
            }

            const newName = updatedSkill.trim();

            if (newName === "") {
                alert("Skill name cannot be empty.");
                return;
            }

            // Check for duplicate skills
            const alreadyExists = skills.some(function(existingSkill, i) {

                return i !== index &&
                    existingSkill.toLowerCase() === newName.toLowerCase();

            });

            if (alreadyExists) {
                alert("This skill already exists.");
                return;
            }

            // Update skill in array
            skills[index] = newName;

            // Save updated array
            saveSkills();

            // Display updated skills
            displaySkills();

        });

        // Create Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "delete-skill";

        // Delete skill when clicked
        deleteBtn.addEventListener("click", function() {

            skills.splice(index, 1);

            saveSkills();

            displaySkills();

        });

        // Add elements to card
        skillCard.appendChild(skillName);

        skillCard.appendChild(editBtn);

        skillCard.appendChild(deleteBtn);

        // Add card to container
        skillsContainer.appendChild(skillCard);

    });

}

// STEP 6: Add a new skill

addSkillBtn.addEventListener("click", function() {

    const newSkill = newSkillInput.value.trim();

    if (newSkill === "") {

        alert("Please enter a skill.");

        return;

    }

    // Prevent duplicate skills
    const alreadyExists = skills.some(function(skill) {

        return skill.toLowerCase() === newSkill.toLowerCase();

    });

    if (alreadyExists) {

        alert("This skill already exists.");

        return;

    }

    skills.push(newSkill);

    saveSkills();

    displaySkills();

    newSkillInput.value = "";

});


// STEP 7: Display saved skills when website opens

displaySkills();


// Find the contact form


// Listen for form submission

const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    const formStatus = document.getElementById("formStatus");

    if (name === "" || email === "" || subject === "" || message === "") {
        formStatus.textContent = "Please fill all the fields.";
        formStatus.style.color = "red";
        return;
    }

    const contactData = {
        name: name,
        email: email,
        subject: subject,
        message: message
    };

    formStatus.textContent = "Sending message...";
    formStatus.style.color = "blue";

    try {

        const response = await fetch("https://garv-arora-portfolio.onrender.com/contact", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(contactData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error("Could not submit your message.");
        }

        formStatus.textContent = result.message;
        formStatus.style.color = "green";

        contactForm.reset();

    } catch (error) {

        formStatus.textContent = "Unable to send message. Please try again.";
        formStatus.style.color = "red";

        console.error(error);

    }

});


function toggleTheme() {
    document.body.classList.toggle("dark-mode");

    let isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem("theme", isDark ? "dark" : "light");

    document.getElementById("theme-toggle").innerText =
        isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
}

// Load saved theme
let savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    document.getElementById("theme-toggle").innerText = "☀️ Light Mode";
}

// STEP 1: Select all sections

const sections = document.querySelectorAll("section");


// STEP 2: Add reveal class to every section

sections.forEach(function(section) {
    section.classList.add("reveal");
});


// STEP 3: Create an Intersection Observer

const observer = new IntersectionObserver(function(entries) {

    entries.forEach(function(entry) {

        // Check whether the section is visible

        if (entry.isIntersecting) {

            // Make the section visible

            entry.target.classList.add("active");

            // Stop observing this section

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.15
});


// STEP 4: Start observing every section

sections.forEach(function(section) {
    observer.observe(section);
});

// STEP 1: Select all navbar links

const navLinks = document.querySelectorAll('nav a[href^="#"]');


// STEP 2: Select all sections

const pageSections = document.querySelectorAll("section");


// STEP 3: Create navigation observer

const navObserver = new IntersectionObserver(function(entries) {

    entries.forEach(function(entry) {

        if (entry.isIntersecting) {

            // Get the ID of the visible section

            const currentSectionId = entry.target.id;

            // Remove active class from all navbar links

            navLinks.forEach(function(link) {

                link.classList.remove("nav-active");

            });

            // Find the matching navigation link

            const activeLink = document.querySelector(
                'nav a[href="#' + currentSectionId + '"]'
            );

            // Highlight the matching link

            if (activeLink) {

                activeLink.classList.add("nav-active");

            }

        }

    });

}, {
    rootMargin: "-35% 0px -55% 0px"
});


// STEP 4: Observe every section

pageSections.forEach(function(section) {

    navObserver.observe(section);

});

// STEP 1: Select the Back to Top button

const backToTopBtn = document.getElementById("backToTop");


// STEP 2: Detect scrolling

window.addEventListener("scroll", function() {

    if (window.scrollY > 300) {

        backToTopBtn.style.display = "flex";

    } else {

        backToTopBtn.style.display = "none";

    }

});


// STEP 3: Scroll to top when clicked

backToTopBtn.addEventListener("click", function() {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});

// STEP 1: Select the hamburger button

const menuToggle = document.getElementById("menu-toggle");


// STEP 2: Select the navigation

const navigation = document.querySelector("header nav");


// STEP 3: Open and close the menu

menuToggle.addEventListener("click", function() {

    navigation.classList.toggle("nav-open");

    const isOpen = navigation.classList.contains("nav-open");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

});


// STEP 4: Close menu after clicking a navigation link

const mobileNavLinks = navigation.querySelectorAll('a[href^="#"]');

mobileNavLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        navigation.classList.remove("nav-open");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute("aria-label", "Open navigation menu");

    });

});

// STEP 1: GitHub username

const githubUsername = "garvtc626";


// STEP 2: Select the GitHub card

const githubCard = document.getElementById("github-card");


// STEP 3: Create an async function

async function getGitHubProfile() {

    try {

        // STEP 4: Request data from GitHub API

        const response = await fetch(
            `https://api.github.com/users/${githubUsername}`
        );


        // STEP 5: Check whether the request was successful

        if (!response.ok) {

            throw new Error("Unable to fetch GitHub profile");

        }


        // STEP 6: Convert response into JavaScript object

        const data = await response.json();


        // STEP 7: Display the received information

        githubCard.innerHTML = `

            <img src="${data.avatar_url}" alt="GitHub profile picture">

            <h3>${data.name || data.login}</h3>

            <p>${data.bio || "No bio available."}</p>

            <div class="github-stats">

                <div>
                    <strong>${data.public_repos}</strong>
                    <p>Repositories</p>
                </div>

                <div>
                    <strong>${data.followers}</strong>
                    <p>Followers</p>
                </div>

                <div>
                    <strong>${data.following}</strong>
                    <p>Following</p>
                </div>

            </div>

            <a href="${data.html_url}" target="_blank" rel="noopener noreferrer">
                Visit GitHub Profile
            </a>

        `;

    }

    catch (error) {

        githubCard.innerHTML =
            "<p>Unable to load GitHub profile. Please try again later.</p>";

        console.error(error);

    }

}


// STEP 8: Call the function

getGitHubProfile();

// STEP 1: Select HTML elements

const apiTitle = document.getElementById("apiTitle");

const apiBody = document.getElementById("apiBody");

const sendApiBtn = document.getElementById("sendApiBtn");

const apiResponse = document.getElementById("apiResponse");


// STEP 2: Listen for button click

sendApiBtn.addEventListener("click", async function() {

    // Get user input

    const title = apiTitle.value.trim();

    const body = apiBody.value.trim();


    // Validate input

    if (title === "" || body === "") {

        apiResponse.textContent = "Please fill both fields.";

        apiResponse.style.color = "red";

        return;

    }


    try {

        // Show loading message

        apiResponse.textContent = "Sending data...";

        sendApiBtn.disabled = true;


        // STEP 3: Send POST request

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/posts",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    title: title,
                    body: body,
                    userId: 1
                })
            }
        );


        // STEP 4: Check response

        if (!response.ok) {

            throw new Error("Request failed");

        }


        // STEP 5: Convert response into JSON

        const data = await response.json();


        // STEP 6: Display server response

        apiResponse.style.color = "green";

        apiResponse.innerHTML = `
            <h3>Data sent successfully!</h3>
            <p><strong>Server ID:</strong> ${data.id}</p>
            <p><strong>Title:</strong> ${data.title}</p>
            <p><strong>Message:</strong> ${data.body}</p>
        `;

        // Clear input fields

        apiTitle.value = "";

        apiBody.value = "";

    }

    catch (error) {

        apiResponse.textContent =
            "Something went wrong. Please try again.";

        apiResponse.style.color = "red";

        console.error(error);

    }

    finally {

        sendApiBtn.disabled = false;

    }

});
