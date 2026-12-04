// Use consistent spacing and semicolons throughout this file.
const defaultProjects = [
    {
        name: "Battle Game",
        language: "Python",
        completed: true
    },
    {
        name: "Portfolio",
        language: "JavaScript",
        completed: true
    },
    {
        name: "Calculator",
        language: "JavaScript",
        completed: false
    }
];

const isValidProject = (project) => {
    if (project === null || typeof project !== "object" || Array.isArray(project)) {
        return false;
    }

    if (typeof project.name === "string" && typeof project.language === "string" && typeof project.completed === "boolean"){
        return true;
    } else {
        return false;
    }
};

const parseProjects = (str) => {
    try {
        const saved = JSON.parse(str);

        if (Array.isArray(saved) && saved.every(isValidProject)) {
            return saved;
        }

        return [];
    } catch (error) {
        return []
    } 
}

// Read the storage entry once for both parsing and choosing the initial list.
let storedProjects;
try {
    storedProjects = localStorage.getItem("projects");
} catch (error) {
    storedProjects = null;
    alert("Error reading saved data... default projects loading.");
}

const savedProjects = parseProjects(storedProjects);
const projects = storedProjects !== null ? savedProjects : defaultProjects;

// Keep DOM references together and share the results element with the click handler.
const projectForm = document.querySelector("#project-form");
const projectNameInput = document.querySelector("#project-name");
const projectLanguageInput = document.querySelector("#project-language");
const searchInput = document.querySelector("#search");
const searchOutput = document.querySelector("#search-output");
const results = document.querySelector("#results");
const selected = document.querySelector("#selected-project");
const stats = document.querySelector("#project-stats");
const sortControl = document.querySelector("#sort-project");
const statusFilter = document.querySelector("#status-filter");

searchOutput.textContent = "Start typing to search...";

// Share the storage write while keeping its timing in each action handler.
const saveProjects = () => {
    localStorage.setItem("projects", JSON.stringify(projects));
};

const updateStats = () => {
    const completedCount = projects.filter(project => project.completed).length;
    const incompleteCount = projects.length - completedCount;

    stats.textContent = `Total Projects: ${projects.length} | Completed: ${completedCount} | In Progress: ${incompleteCount}`;
};

updateStats();

const renderProjects = (projectList) => {
    // Clear the results here because this renderer was the only caller of clearResults.
    results.textContent = "";
    selected.textContent = "No project selected";

    // Use the card builder directly since it only needs the project argument.
    projectList.forEach(createProjectCard);
};

const filterProjects = () => {
    // Reuse the trimmed input for the display and the case-insensitive search.
    const searchText = searchInput.value.trim();
    const searchTerm = searchText.toLowerCase();
    searchOutput.textContent = searchTerm === ""
        ? "Showing all projects"
        : `Searching for: ${searchText}`;

    let matchingProjects = projects.filter(project =>
        project.name.toLowerCase().includes(searchTerm) ||
        project.language.toLowerCase().includes(searchTerm)
    );

    // Keep the strict boolean checks for each status and align both branches.
    if (statusFilter.value === "completed") {
        matchingProjects = matchingProjects.filter(project => project.completed === true);
    } else if (statusFilter.value === "progress") {
        matchingProjects = matchingProjects.filter(project => project.completed === false);
    }

    // An empty render already cleared the temporary message, so skip creating it.
    if (matchingProjects.length > 0) {
        if (sortControl.value === "name-asc") {
            matchingProjects.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortControl.value === "name-desc") {
            matchingProjects.sort((a, b) => b.name.localeCompare(a.name));
        }
    }

    renderProjects(matchingProjects);
};

const createProjectCard = (project) => {
    const card = document.createElement("div");
    card.classList.add("project-card");

    const title = document.createElement("h3");
    const language = document.createElement("p");
    const status = document.createElement("p");
    const toggleButton = document.createElement("button");
    const deleteButton = document.createElement("button");
    const editButton = document.createElement("button");

    title.textContent = project.name;
    language.textContent = `Language: ${project.language}`;
    status.textContent = project.completed ? "Completed" : "In Progress";
    toggleButton.textContent = project.completed ? "Mark In Progress" : "Mark Completed";
    deleteButton.textContent = "Delete Project";
    editButton.textContent = "Edit Project";

    // Append the card children together in their existing display order.
    card.append(title, language, status, toggleButton, deleteButton, editButton);
    results.appendChild(card);

    toggleButton.addEventListener("click", (event) => {
        event.stopPropagation();

        try {
            project.completed = !project.completed;

            saveProjects();

        } catch (error) {
            project.completed = !project.completed;
            alert("Unable to save project changes.");
            return;
        }

        updateStats();
        filterProjects();
    });

    deleteButton.addEventListener("click", (event) => {
        event.stopPropagation();

        const projectIndex = projects.findIndex(item => item === project);

        if (projectIndex !== -1) {

            try {
                projects.splice(projectIndex, 1);
                saveProjects();
            } catch(error){
                projects.splice(projectIndex, 0, project);
                alert("Unable to save project changes.");
                return;
            }

            filterProjects();
            updateStats();
        }
    });

    editButton.addEventListener("click", (event) => {
        event.stopPropagation();

        const newName = prompt("Enter a new project name:", project.name);

        if (newName === null) {
            return;
        }

        if (newName.trim() === "") {
            alert("Project name cannot be empty");
            return;
        }

        const newLanguage = prompt("Enter a new programming language:", project.language);

        if (newLanguage === null) {
            return;
        }

        if (newLanguage.trim() === "") {
            alert("Project language cannot be empty");
            return;
        }

        const originalName = project.name;
        const originalLang = project.language;

        try {
            project.name = newName.trim();
            project.language = newLanguage.trim();
            saveProjects();
        } catch (error) {
            project.name = originalName;
            project.language = originalLang;
            alert("Unable to save project changes.");
            return;
        }

        filterProjects();
        updateStats(); 
    });
};

projectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const projectName = projectNameInput.value.trim();
    const projectLanguage = projectLanguageInput.value.trim();

    if (projectName === "" || projectLanguage === "") {
        alert("Please fill in both fields");
        return;
    }

    const newProject = {
        name: projectName,
        language: projectLanguage,
        completed: false
    };

    try {
        projects.push(newProject);

        saveProjects();

    } catch(error){
        projects.pop();
        alert("Unable to save project changes.");
        return;

    }

    filterProjects();
    updateStats();
    projectForm.reset();
});

renderProjects(projects);

// Both dropdowns only refresh the results, so register the same handler directly.
sortControl.addEventListener("change", filterProjects);
statusFilter.addEventListener("change", filterProjects);

// Keep the search-specific selection reset before filtering.
searchInput.addEventListener("input", () => {
    filterProjects();
});

results.addEventListener("click", (event) => {
    const card = event.target.closest(".project-card");

    if (card) {
        document.querySelectorAll(".project-card").forEach((result) => {
            result.classList.remove("selected");
        });

        const title = card.querySelector("h3");
        selected.textContent = `Selected project: ${title.textContent}`;

        card.classList.add("selected");
    }
});
