Delhi Heritage Trail - static website (Team 15)
Web Designing capstone (DCSE0152), B.Tech CSE (Data Science), NIET Greater Noida. Supports SDG 11.

HOW TO OPEN
Open index.html in a browser. There is nothing to install and no server code.

FILES
  index.html, monuments.html, gallery.html, festivals.html, contact.html   the five pages
  style.css                                                                one shared style sheet
  script.js                                                                one shared script (loaded by every page)
  images/                                                                  the six photographs (see below)
  tests/check-site.js                                                      the 16 automated checks (optional)

WHAT script.js ADDS
  every page : Menu button on phones, dark-mode switch (remembered), back-to-top button
  Home       : place of the day
  Monuments  : table search, UNESCO filter, sortable columns, age column, visit planner
  Gallery    : photo viewer (arrow keys to move, Esc to close)
  Festivals  : search box, Republic Day countdown
  Contact    : field-by-field validation, live character counter, saved draft,
               valid enquiry saved in the browser (local storage)

PHOTOGRAPHS
Add openly licensed photos in the images folder with these exact lower-case names:
  red-fort.jpg, qutb-minar.jpg, national-war-memorial.jpg,
  akshardham-temple.jpg, india-gate.jpg, lotus-temple.jpg
Until a photo is added, its tile shows the monument name. Keep a short list of each
photo's source and licence in this repository (see the maintenance plan in the report).

PUBLISH ON GITHUB PAGES
Repository Settings > Pages > Branch: main, folder: / (root) > Save.
The site then opens at https://<username>.github.io/<repository-name>/

RUN THE CHECKS (optional)
  npm install playwright
  npx playwright install chromium
  node tests/check-site.js
