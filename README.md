# Project Explorer

Project Explorer is a browser-based project tracker. It displays each project's name, programming language, and completion status, and saves changes in the current browser.

## Features

- Add projects, edit their names and languages, delete them, and switch their status between In Progress and Completed.
- Search by project name or language as you type, filter by completion status, and sort by name in either direction.
- Select a project card to highlight it and see its name. View counts for all projects, completed projects, and projects in progress.

## Technologies

- HTML5 and CSS3 for page structure and styling
- Vanilla JavaScript and the DOM API for rendering and interactions
- The Web Storage API (`localStorage`) and JSON for persistence

## Run locally

From the project root, start a local web server with Python 3:

```sh
python3 -m http.server 8000
```

Open [Project Explorer](http://localhost:8000/practice.html) in your browser. The application requires no package installation or build step.

## Technical implementation

- **Data validation.** The add and edit handlers trim names and languages and reject blank values. When loading saved data, the application checks that the parsed JSON is an array and that every record has string values for its name and language and a boolean completion status.
- **Error handling and persistence.** The application saves the project list as JSON under the `projects` key in `localStorage`. It loads sample projects when there is no saved entry and alerts the user before loading samples if a storage read throws. Malformed JSON or saved data that fails validation produces an empty list.
- **Rollback on save failure.** If saving throws after an add, edit, delete, or status change, the handler reverses the in-memory change and alerts the user. A failed deletion restores the project to its original position. The app refreshes cards and counts after a successful save.
- **DOM manipulation.** JavaScript creates project cards with `document.createElement()`, inserts project text with `textContent`, and rebuilds the visible list when search, filter, or sort inputs change. A click listener on the results container handles card selection through event delegation.

## Skills demonstrated

Form and stored-data validation, exception handling and state rollback, event-driven DOM updates, array filtering and sorting, and JSON serialization for browser storage.
