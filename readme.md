# Maptify

## Overview
**Maptify** is an interactive mapping application built during *The Complete JavaScript Course by Jonas Schmedtmann*.  
It allows users to record workouts (running or cycling) by selecting their location on an interactive map and storing workout data such as distance, duration, and other statistics.  
This project demonstrates how to integrate third-party map APIs, handle geolocation data, manage user input, and store information locally in the browser.

## Features
- Geolocation – automatically detects the user’s current location.  
- Interactive Map – users can add workouts directly by clicking on the map.  
- Workout Logging – save details like distance, duration, cadence (for running), and elevation gain (for cycling).  
- Persistent Data – workouts are stored using `localStorage` and remain available after page reload.  
- Dynamic UI – workouts are displayed in a list and on the map with markers.  
- Form Handling – toggle between input fields depending on workout type.  
- Map Navigation – zoom and focus on a selected workout marker.  

## Technologies Used
- HTML  
- CSS  
- JavaScript (ES6+)  
- Leaflet.js (for map functionality)  

## Learning Objectives
This project focuses on mastering:
- Working with the Geolocation API.  
- Integrating third-party libraries like Leaflet.js.  
- Managing and validating user input.  
- Using classes and object-oriented programming in JavaScript.  
- Persisting and retrieving data with `localStorage`.  
- DOM manipulation and event handling.  

## How to Run
1. Clone the repository:
   ```bash
   git clone https://github.com/GuyBiton/js-studies.git
   ```
2. Navigate to the `maptify` directory.  
3. Open `index.html` in your browser.  
4. Allow location access when prompted.  

## Credits
Developed by **Guy Biton** as part of the **JavaScript Studies** portfolio.  
Based on project materials by [Jonas Schmedtmann](https://www.udemy.com/course/the-complete-javascript-course/).
