---
title:  'Project Proposal'
author:
- Dan Pomerantz, Jaya Nilakantan
- 420-620-DW
---

# Web Development Project Proposal - Identification and summary

## Identification

Student participant names:

1. Balkaran Singh Khosa
2. Prabhjot Aulakh
3. Johakim Fontaine Barboza
4. Kristian Garkov

The name of your team’s software company: CSGyms

Official project name (can be changed later): Easy Workout

Project’s internal codename (cannot be changed later): easyworkout

## Tech Stack
- Languages: TypeScript (backend and frontend)
- Database: MongoDB and Mongoose ORM
- Server: ExpressJS API
- Client: React-Native application

## Project summary
A gym app that helps users track workouts, exercises, and progress. Features include: 
- Easily create custom workouts for almost every body part.
- View workouts created by other users for inspiration. Ability to "favourite" workouts.
- Track fitness progression and history with charts and graphs.
- CRUD functionality for workouts
- AI generated workout routines (stretch goal)

**Dataset(s)**
- Gym Exercise Dataset (https://www.kaggle.com/datasets/niharika41298/gym-exercise-data?resource=download)

**What Makes My Website Unique?**
- Progress tracking with interactive charts.
- Custom workout builder for personalized routines.
- View workouts created and shared by other users for inspiration.
- Ability to filter/search for workouts/exercises.
- Allow AI to create workouts (stretch goal).

### Target user personas

### User persona 1

**Persona description**: Fitness freak who wants simplify creating workout plans

**Name**: Joe

**Importance of users corresponding to this persona**: Decently important! Arround 30% of people.

**Broad goal**: To get stronger, easily customize their workouts and track progress.

User stories (give at least 2):

**How the software satisfies the needs of this user profile:**

- As a person that has a decent knowledge on fitness, I want an app that lets me easily customize my own workout plans and select various different exercises for different days (e.g "leg day, chest day, etc").

*Ability to choose which body part you want to get exercises from*
*Ability to build a workout and save it for later use in just a few minutes*


- As a person that has a decent knowledge on fitness, I want to be able to track my progress over time

*Line chart(s) to see progress over time (number of reps, sets and resistance)*

---

### User persona 2

**Persona description**: Someone who has 0 fitness/workout knowledge and wants an app to create workouts quickly 

**Name**: David

**Importance of users corresponding to this persona**: Very important! Around 60% of users.

**Broad goal**: To maintain a healthy lifestyle and get into fitness.

User stories (give at least 2):

- As a person that is a beginner in the world of fitness, I want a way to be able to browse pre-existing workout plans

*A curated workout view where you can pick from a list of pre existing workout plans made by other users*
*A description of what muscle the workout is supposed to be focused on*

- As a person that is a beginner in the world of fitness, I want a way to preview exercises and understand how they are meant to be performed

*Be able to see youtube videos of the exercises in questions*
*Be able to see the difficulty level of each exercise*

- As a person with no knowledge of fitness, I want to be able to hop on the app and immedietly get a workout routine

*Automated workout generated for the day by AI*

---

### User persona 3

**Persona description**: Wants to share their workout plan with the community

**Name**: Tony

**Importance of users corresponding to this persona**: Not as important Around 10% of user (probably less).

**Broad goal**: To share their knowlege with the community

User stories (give at least 2):

- As a person that is already advanced when it comes to fitness, I want to be able to help beginners by giving them workout plans to follow

*Be able to share created workout plans, with relevant hashtags*

- As a person that is already advanced when it comes to fitness, I want to grow an online business by sharing valuable 
knowledge with the fitness community to attract potential customers.

*Ability to add lengthy description to shared workouts (including social media links)*


## Mockups

Main UI:

![main UI](img/mainUI.png)

List of features presented:

- Navigation bar at the bottom to access each of the individual sections of the app.
- Random workout that is suggested to the user when they first open the app.
- Search bar to search for a workout that other users have published.
- Filter menu to filter through other users' workouts. An example of a filter is the muscle group that the workout targets.

---

Exercises page UI:

![exercies UI](img/exercisesUI.png)

List of features presented:

- List of exercises that can be added to a workout.
- Each exercise is a tile that contains its name, description, and other information such as difficulty.
- Search bar and filter menu to search for specific exercises. For example, showing only exercises that target the arms.

My workouts page UI:

![my workouts page UI](img/myWorkoutsUI.png)

List of features presented:

- List of workouts created by the user.
- Each workout is a tile that contains its name and list of exercises.
- When clicking on a workout, more information is displayed, as well as the ability to mark it as completed.
- Filter menu to find a specific workout.

Profile page UI:

![profile UI](img/profileUI.png)

List of features presented:

- The current user's profile page, showing their name and profile picture.
- Button to edit parts of the user's profile, such as their name, profile picture, and email.
- Scrollable list of every workout the user has saved. When clicking on a workout, all the information about it is displayed.
