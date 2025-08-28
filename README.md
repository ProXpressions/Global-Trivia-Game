Global Trivia Game
Welcome to the Global Trivia Game! This is an interactive web application built with React that allows users to explore countries around the world and test their geography knowledge with a dynamic quiz. The application fetches real-time data from the REST Countries API to provide an ever-changing and engaging experience.

Features
Dynamic Country Data: All information is fetched live from the REST Countries API.

Interactive Homepage: Browse a grid of country cards with key information at a glance.

Search, Filter & Sort:

A real-time search bar to find countries by name.

Filter countries by region (e.g., Africa, Europe, Asia).

Sort countries by name (A-Z, Z-A) or population (High-Low, Low-High).

Light/Dark Theme: A theme toggler allows users to switch between light and dark modes, with their preference saved in their browser for future visits.

Game & Quiz Section:

Daily Challenge: A special card on the homepage that presents a new, unique trivia question every day.

Quiz Zone: A dedicated quiz page with dynamically generated questions based on country data.

Dynamic Quiz Functionality:

Randomized Questions: Questions about country flags and capitals are created on the fly.

Randomized Answers: Multiple-choice options are shuffled to ensure the correct answer's position is always different.

Immediate Feedback: Answer buttons provide instant visual feedback (green for correct, red for incorrect).

Quiz Summary: A final screen displays the user's score and a review of their answers.

Responsive Design: The layout is fully responsive and adapts seamlessly to different screen sizes, from mobile phones to desktop monitors.

Tech Stack
React: A JavaScript library for building user interfaces.

Tailwind CSS: A utility-first CSS framework for styling.

Lucide React: For clean and optimized icons.

Project Structure
The application is organized into several key components:

App.js: The main component that manages the overall layout, theme, and navigation between the homepage and the quiz page.

HomePage.js: Contains all the logic for the homepage, including fetching country data, the search/filter/sort functionality, the "Show More" pagination, and the Game Section.

QuizPage.js: A self-contained component that handles the entire quiz experience. It fetches its own data from the REST Countries API to generate a unique set of 10 questions and manages the quiz state from start to finish.

Setup and Installation
To run this project locally, follow these steps:

Clone the repository:

git clone <repository-url>

Navigate to the project directory:

cd <project-directory>

Install the dependencies:

npm install

Start the development server:

npm start

The application will be available at http://localhost:3000.

API Usage
This project relies on the REST Countries API (https://restcountries.com/v3.1/all). All data for the country cards and the dynamic quiz questions is fetched from this public API.