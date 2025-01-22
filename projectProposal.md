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


_n.b: A software project usually has a codename which is immune to the vagaries of your company’s marketing department. For example, one notorious version of Windows was internally referred to as “Longhorn” and one notorious version of Mac OS was referred to as “Rhapsody”. The latter-day tradition of naming versions of Mac OS after cats or places in California comes directly from the much older tradition of internal software codenames._

_You should give your project a codename so that you can use it inside your software; it gives you an obvious namespace, a name for a singleton object, a prefix for whatever APIs you create, and so on. It should be something fun and memorable, but be careful, because names written in code are much harder to change than names invented by the marketing department!_


## Project summary
A gym app that helps users track workouts, exercises, and progress. It includes workout plans, exercise history, and real-time data using MongoDB.

**Dataset(s)**
- Gym Exercise Dataset (https://www.kaggle.com/datasets/niharika41298/gym-exercise-data?resource=download)


**What Makes My Website Unique?**
- Progress tracking with interactive charts.
- Custom workout builder for personalized routines.


### About user personas

In order to correctly choose what features to develop and in what order, we need to think about “target user personas" for our software – in other words, to classify the types of people who would be likely to use the software in different ways. Individuals may fall into different user personas over time depending on how they are using the software at a given moment. For example, if your app were a collaborative recipe book web app, your target user personas might include:

- recipe contributors, who want to write recipe profiles and put them on the site, and therefore need good recipe editing tools;
- recipe browsers, who are looking for a recipe to cook, and therefore need an excellent browsing and search system;
- people currently using the app while cooking, who may need a customized view of a recipe that they can put on a tablet propped up in the kitchen;
- recipe moderators, whose role is to do quality verification for the recipes, make sure that all sections of recipes are filled in, remove inappropriate language, and so on;
- … and perhaps other categories?

Note that the same individual may be a “recipe browser” at some times and a “recipe contributor” at others.

Developing user personas for your own project will help you tailor your features to particular people, and to prioritize between features.

When we have figured out our target user personas, we write “use cases” describing how our target user personas are likely to interact with our software.

### Example

---

**Persona description**: Recipe browser

**Name**: Bert

**Importance of users corresponding to this profile**: Very important! 90% or more of people

**Broad goal**: To find something to cook

**How the software satisfies the needs of this user profile**:

- User story  
  _Feature provided for the use case_

- As a recipe browser, I want to find a dish that I wish to cook (e.g. “steak au poivre”)  
  _A search box somewhere on top_  
  _A profile history of recently visited recipes_

- As a recipe browser, I wish to save recipes I like in order to find them again later  
  _A “recipe book”_  
  _The ability to star individual recipes_

- As a recipe browser, I wish to explore the available recipes to find something interesting to cook  
  _A “most recent recipes” view_  
  _A “search by ingredient” page?_

---

### Target user personas

Please copy and paste the below “user persona" section as many times as necessary. There must be at least 2; there are likely to be 3 or more. Note that “administrators” and so on are users too. You may change these personas later if you need to.

---

### User persona 1

**Persona description**: Wants to track and make their own workout plan

**Name**: Joe

**Importance of users corresponding to this persona**: Decently important! Arround 30% of people.

**Broad goal**: To get stronger and customize their workouts

User stories (give at least 2):

**How the software satisfies the needs of this user profile:**
- User story  
  _Feature(s) provided_

- As a person that has a decent knowledge on fitness, I want an app that lets me easily customize my own workout plans and select various different exercises for different days (e.g "leg day, chest day, etc")
*A search box for to look for exercises*
*A way to add various excercises to different workouts for different days*


- As a person that has a decent knowledge on fitness, I want to be able to track my progress over time
*A tracker view to see progress over time*

---

### User persona 2

**Persona description**: Wants to find easy premade workout plans to follow

**Name**: David

**Importance of users corresponding to this persona**: Very important! Around 60% of users.

**Broad goal**: To maintain a healthy lifestyle and get into fitness

User stories (give at least 2):

- User story  
  _Feature(s) provided_

- As a person that is a beginner in the world of fitness, I want a way to be able to browse pre-existing workout plans
A curated workout view where you can pick from a list of pre existing workout plans
A description of what muscle the workout is supposed to be focused on

- As a person that is a beginner in the world of fitness, I want a way to preview exercises and understand how they are meant to be performed
Be able to see youtube videos of the exercises in questions
Be able to see the difficulty level of each exercise

---

### User persona 3

**Persona description**: Wants to share their workout plan with the community

**Name**: Tony

**Importance of users corresponding to this persona**: Not as important Around 10% of user (probably less).

**Broad goal**: To share their knowlege with the community

User stories (give at least 2):

- User story  
  _Feature(s) provided_

- As a person that is already advanced when it comes to fitness, I want to be able to help beginners by giving them workout plans to follow
Be able to share created workout plans

- As a person that is already advanced when it comes to fitness, I want to be able to go in depth on every choice I make within a workout and have access to details on every exercise
Be able to see extra details such as what muscle the exercise targets
Be able to finely adjust the ammount of sets/reps/time for every exercise


## Mockups

Insert one or more sketches/mockups of your project’s user interfaces here. After each mockup, write a list of which features from the table above are shown in each mockup and where they are represented. (You may also draw that directly on the mockup, with arrows.)

Please produce as many mockups as necessary to show as much of your application as possible.

n.b: If you submit a photo using a phone/tablet camera, please ensure it is as legible/clear as possible by taking the photo in good lighting and by positioning the camera directly above. Alternatively, you can use a scanner, or make your sketches in a mockup or vector drawing program such as Pencil or Figma.

---

Main UI:

(image here)

List of features presented:

- Feature 1
- Feature 2

---

Search UI (or whatever):

(image here)

List of features presented:

---

Details page UI (or whatever):

(image here)

List of features presented:







## Grading rubric criteria

### Project identification and summary

* The group has written a clear, accurate, and concise summary of the goal of the project. The goal is ambitious but attainable and, ideally, responds to a clear human need. 
* The goals of this project are realistic within the constraints of publicly available technology and the group has agreed upon a web development technology stack (e.g., front-end, back-end, database). 
* The group has identified a relevant dataset. The dataset is of a sufficient size and is clearly appropriate for the project. 
* The group has identified other similar software and, ideally, carved out a clear differentiation between their proposal and publicly existing software packages. 

### User Profiles

* The group has identified at least two (but very possibly more) user profiles. The group has demonstrated a comprehension of those user profiles’ needs, goals, and desires within the context of the software that they intend to implement.
* The group has identified at least three user stories per profile. The user stories express the goals of the user personas through the lens of the software that the group will write.
* The group has written at least one feature to correspond to each user story. The features are precise enough to be understandable.

### Mock-ups

* The group has produced at least three (but very possibly more) mock-ups. The mock-ups correspond to the features as expressed in the User Profiles section and those features are listed.
* The mock-ups can either be done using software or else on paper, but they contain enough detail that it is possible to understand the basic flow of the user interface.
* In cases where a single user interface can have multiple states, it is clear what those states would be from looking at the mock-up, or from additional text next to the mock-up.

### Professional expectations

* The proposal is written in a professional style, with good grammar and proper spelling.
* All parts of the proposal are completed.
* The group has chosen an appropriate company name, project name, and internal codename that can be repeated out loud in polite company.
* The proposal is submitted as a Markdown document in the GitLab project repo.