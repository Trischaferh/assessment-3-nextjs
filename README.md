============================================================
MYJAMJAR - PROJECT MANAGEMENT DASHBOARD
https://assessment-3-nextjs.vercel.app/
============================================================

CONTENTS

1. About the Project
2. Application Features
   2.1 Dashboard Homepage
   2.2 Projects Page
   2.3 Tasks Page
   2.4 People Page
   2.5 Library Page
   2.6 About Page
3. Technologies Used
4. Getting Started
5. Installation
6. API Integration
7. Running the Application
8. Deployment


1. ABOUT THE PROJECT

MyJamJar is a project management dashboard developed using Next.js and
React. It connects to the JamJar API to retrieve and manage workspace
information.

The application provides a central place to manage projects, tasks,
milestones, team members and attachments.


2. APPLICATION FEATURES


2.1 DASHBOARD HOMEPAGE

The main dashboard is the home page and gives users a quick overview of
workspace activity. It highlights key counts, tasks that need attention,
progress across projects and recent discussions, allowing users to see
what is happening without opening each project.

It includes:

- Summary cards: Total projects, open tasks, overdue tasks, and milestones
  that are incomplete and have a due date.
- Urgent Tasks: Incomplete tasks that are overdue or due within the next
  seven days. Selecting a task opens its project's Tasks tab and highlights
  that task. Tasks without a project link to the Projects page.
- Project Progress: Progress percentages for up to five projects, based
  on completed tasks.
- Recent Discussions: The five newest comments.

2.2 PROJECTS PAGE

The Projects page is the workspace's central place to view and manage
projects. Project cards show each project's name, description and
task-completion progress. Users can create projects, edit project details
or delete a project after confirming.

Selecting a project opens its detail page, with four tabs:

- Overview: Task-count cards, upcoming milestones and recent discussions.
  Selecting a task-count card opens the Tasks tab with that status filter.
- Tasks: Tasks for that project, which can be filtered by status or
  assignee and sorted by due date or name.
- Milestones: View, create and delete project milestones.
- Discussion: View comments associated with the project.

2.3 TASKS PAGE

The Tasks page provides a workspace-wide view of tasks. Users can create
tasks with a name, project, description and optional due date. Tasks can
also be filtered by project, assignee or status, and sorted by name or due
date. The task list uses a table on desktop and a card layout on smaller
screens.

Selecting a task opens a details modal. From there, users can change its
status; edit its name, project, description, assignee or due date; and
delete it with confirmation.

The modal also supports managing checklist items by adding, editing,
completing and deleting them. Users can also view paginated comments
or add a comment.

2.4 PEOPLE PAGE

The People page gives users an overview of team members and their
assigned work. Each card shows a person's name, email and number of
open tasks.

Selecting a card opens further details, including email verification
status, join date and assigned tasks, with due dates and relevant
status indicators.

2.5 LIBRARY PAGE

The Library page is intended to bring attachments and time logs together.
Currently, users can browse attachment records and search by filename
or uploader. File size and date-added information are not available
in the current API data.

Attachment upload, download, delete and save-edits actions are not
functional yet. The Time Logs tab is a placeholder.

2.6 ABOUT PAGE

The About page describes MyJamJar's purpose and introduces its main
features. It helps users understand how the dashboard brings project,
task, team and shared-resource information together.


3. TECHNOLOGIES USED

- Next.js
- React
- JavaScript
- Bootstrap
- CSS
- Lucide React
- Axios
- JamJar API


4. GETTING STARTED

Requirements:
- Node.js
- npm
- Access to the JamJar API
- A valid JamJar workspace and account


5. INSTALLATION

1. Clone the GitHub repository:

   git clone <repository-url>

2. Open the project folder:

   cd assessment-3-nextjs

3. Install the project dependencies:

   npm install

4. Create a .env.local file in the root of the project.

5. Add the required API configuration:

   API_URL=your-api-url
   WORKSPACE_ID=your-workspace-id
   INTEGRATION_NAME=your-integration-name

   Replace these example values with the configuration supplied for
   your JamJar workspace. Do not share or commit your environment file.

6. Start the development server:

   npm run dev

7. Open http://localhost:3000 in your browser.


6. API INTEGRATION

MyJamJar uses the JamJar API to retrieve and manage workspace data.

The application communicates with the API using Axios. Requests include
the required workspace and integration information in their headers.

Authenticated requests also include a Bearer token obtained through
the application's login process. The token is stored in an HTTP-only
cookie and retrieved by the server when making authenticated requests.

The API is used to manage:
- Projects
- Tasks
- Milestones
- Checklist items
- Comments
- Users
- Attachments

API responses are used to display workspace information and update data
when users perform actions within the dashboard.


7. RUNNING THE APPLICATION

Create a production build:
   npm run build

Run the production version locally:
   npm start

Check for linting issues:
   npm run lint


8. DEPLOYMENT

The application is deployed using Vercel. The required environment
variables must also be configured in the Vercel project settings for
the deployed application to communicate with the JamJar API.

