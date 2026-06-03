# Part 1

## 1.1 Scope:
Things that we need to test include:
* User login and signup - If this breaks, the user can’t access the service or app. 
* Forgotten password - User needs to find a way to reset the password to recover the account
* User profile - User needs to be able to change photo, email, number, etc
* Notifications - Any notifications regarding alerts, messages, and other events
* Downloading - downloading profiles, images, and other things needs to be handled by showing an error while the backend handles files. 
* Search bar functionality - If the user can’t find what they are looking for, they might leave - shows a relevant display and quickly
* Live location  - needed for security and coordination
* Hiking history - User wants to track progress and achievements - process and store the hike
* Weather and trail conditions - helps hikers prepare for any weather alerts 
* Rating trails - Helps users get a sense of the trail they are planning to hike - creates an average of rating calculations
* Things that we don’t need to test include:
* Website compatibility with all browsers (we are only using Chrome) - focusing on displaying the app on one browser only narrows our focus and allows us to concentrate on a working prototype
* Offline trail maps - difficult to pre-load every single trail when offline and not connected
* Usage of external APIs for communicating with other users - difficult to implement communication across different devices, pre-generated responses display usage of the prototype well enough

## 1.2 Quality Goals:
* No critical bugs with the process of the user signing in and viewing the main map
* Details are accurately saved into the database (e.g., user’s account settings, username/password)
* Zero exceptions in the happy & alternative paths for the app
* Main map of hikes/users loads in under 500 ms
* At least 80% of calls to the local (prototype) database succeed
* Location must update every five seconds to ensure a clear location
* Message delivery time should be less than or equal to 1 second
* For the trail recommendations, trails should load in under 3 seconds. When filters are applied, recommendations show up quickly
* When a user revisits a past hike, the app must remember where the user left off and restore the user's last position

## 1.3 Risks & Priorities
| Area | Why it's risky / costly | Priority (H / M / L) |
| ---- | ----------------------- | -------------------- |
| Making multiple requests to the database in a short timespan | Possible data corruption, failed requests | M |
| Loading information from the map (hikes, other users) | This feature could be fragile due to one or more calls to the database needing to be made; this is an essential component of our application | H |
| Ensuring that the user settings of the minimum/maximum viewer distance/location sharing are functional | Security concerns, privacy is a large selling point for our application | M |
| Messaging system and ensuring users can connect and message other users. | Messages are not sending/loading, appearing late, and are disappearing from chat. Users need this to be able to communicate - this is a core feature | H |
| Search functionality - allows users to search for hikes/trails, other users, and events | Broken or slow search could make it difficult for users to find hikes, trails, and other users. Without this, navigating the app may be more difficult. | M |
| Ensuring that different pages (routes) load relatively quickly | Pages loading slowly makes GoingOutside look unprofessional, and could cause frustration for users | L |

## 1.4 Strategy:

Unit test: A procedure that tests a small, isolated component of the entire application.

Integration test: A procedure where multiple components of an application are tested together to ensure that they function together. This is more complicated to write than unit tests as they require multiple systems to work together.

| Component | Test types we'll apply | Framework | Why this fits |
| --------- | ---------------------- | --------- | ------------- |
| HTML / React | Unit tests / Integration tests | React | Unit tests will be used to test isolated frontend-specific functionality, such as the loading of pages. Integration tests will be used to test the functionality of React, requesting data from the backend. |
| Node.js | Integration tests | Express.js | It would be difficult to test Express.js on its own, as it is a separate framework (already highly tested) that we are using in conjunction with our code. We can test our usage of Express.js instead. |
| Database | Integration tests | Locally-stored JSON file | It would be difficult and require too much extra code to test the database in isolation. It is simpler to test if the database functions by checking that correct data is returned to calls from the frontend. |
| Encryption | Integration tests | bcryptjs | Because this library is already implemented by a third party, unit tests are not needed. Integration tests will be used to ensure that the user’s sensitive information, like passwords when logging in, is successfully encrypted.
| Handling session tokens | Integration tests | jsonwebtoken | Similar reasoning to above. Because this library simply handles web tokens, we just have to test our usage of it. No unit tests are needed as its functionality should already be tested and correct; however its integration with the actual code we wrote needs testing.
| Environment configuration | Unit tests / Integration tests | dotenv | Because we are using a .env file for simple parameters like the port to host the website on and the Google Maps API Key to use, it shouldn’t be too cumbersome to test its functionality individually with our custom variables; therefore unit tests are ideal. Integration tests would also be needed to ensure that Google Maps’ API works after reading the key from the .env file, for example. |

## 1.5 Environment & assumptions
Tests assume:
* Using Chrome browser
* User has Node installed
* Running on MacOS / Windows
* User has a stable internet connection while running
* User has a valid account, including user name, email address, and password
* Location sharing assumes the user allows the website to access the device’s current location.
* The user’s system has an accurate clock and location settings.
* Sending notification features assumes the user allows the notification permission.
* External APIs, such as weather, maps, and location services, may be simulated or mocked when necessary. 
* User only does normal behaviors, which means the user does not try to override the system or try to implant a virus in the webpage

## 1.6 Team roles
| Member | Owns which test categories / components |
| ------ | --------------------------------------- |
| Jiaqi Jing | Write test assumptions and Test Coverage Review |
| Karl Klaffenbach | JSON database unit tests, measuring test metrics |
| Jeanna Park | User profile unit tests - loading, sign in, updating, etc |
| Akilan Paramasivam | Coding unit tests and integration tests |
| Ronald Wen | Improving and refining tests for optimal test coverage |

# Part 2

## 2.1 Required minimums

| Category | Required? | Minimum |
| -------- | --------- | ------- |
| Unit tests | Required | ≥ 50 tests |
| Integration tests | Required | ≥ 30 tests |

## 2.3 Tests by Category

Last updated: 6/2/2026, 10:30 PM (commit 91)
| Category | Count | 2+ examples |
| -------- | ----- | ----------- |
| Unit | 80 passed | num() clamps out-of-range values to min/max; tags() dedupes case-insensitively and caps at 20; findUser() resolves by username and email; haversineMiles() Irvine→LA is ~35 mi; trailMatchScore() returns 1.0 for exact preference match |
| Integration | 61 passed | POST /api/auth/register sets an HttpOnly cookie and returns 201; POST /api/auth/login rejects wrong password with 401; GET /api/trails returns 401 without auth cookie; PUT /api/profile clamps difficulty 99→5; Moro Canyon coords match Crystal Cove State Park |
| End-to-end | 15 passed, 5 failed | Log in with demo account and land on the map; search "Quail Hill" on the Hikes page and see the pin; bio with <script> renders as text, not HTML |

10/6/2026, 10:12 PM (commit 90)
| Category | Count | 2+ examples |
| Unit | 68 passed | store.savePhotoFile - Saves a photo to the uploads directory in the local database; every trail has the required fields - ensures that each trail has correct attributes in the database |
| Integration | 33 passed | Sends GET request to /api/profile, expects default profile attributes; Sends GET request to /api/trails, ensuring at least 30 trails are returned with correct data |
| End-to-end | 15 passed, 5 failed | Tests that contact page list lists all friends of user
Tests that adding a friend makes it such that the friend cannot be “added” again (+ button removed on screen) |



## 2.4 Where the tests live + how to run them

```
goingoutside/tests/unit
goingoutside/tests/integration
goingoutside/tests/e2e
```

Before running, make sure NodeJS is installed and that npm commands work

General commands for running project (also on README in goingoutside folder):

```
# 1. Go to website subfolder
cd goingoutside

# 2. Install node dependencies to run the website
npm install

# 3. Create your .env file using our key template
cp .env.example .env
# Edit .env - set a real JWT_SECRET for account security and add a google api key to make the map work.

# 4. Start the server
npm start
# or for auto-reload during development:
npm run dev

# 5. Open http://localhost:3000
```

Commands for running test:

```
# From inside the goingoutside/ directory (where package.json lives):
cd goingoutside

# Most common — what you'll use day-to-day:
npm test                  # unit + integration (Vitest + Supertest), ~15s
npm run test:unit         # just the pure-helpers + seed tests, ~3s
npm run test:integration  # just the HTTP route tests, ~12s
npm run test:watch        # re-runs as you edit

# Full browser E2E (first time only, downloads Chromium ~150 MB):
npm run test:e2e:install  # one-time
npm run test:e2e          # Playwright spins up a real server on a temp DB

# The rest:
npm run lint              # ESLint
npm run format:check      # Prettier check (use npm run format to auto-fix)
npm run test:coverage     # unit+integration with V8 coverage → ./coverage/index.html
npm run test:load         # k6 load script (needs `brew install k6`, server running on :3000)
npm run test:all          # lint + unit + integration + e2e — the "everything green" check

# Run a single file or a single test:
npx vitest run tests/unit/scoring.test.js
npx vitest run -t "Haversine"            # only tests matching that name
npx playwright test tests/e2e/hikes.spec.js
npx playwright test --debug              # opens the Playwright inspector

# View the Playwright HTML report after an E2E run:
npx playwright show-report

# If npm test ever complains the suites are empty with a "Vitest cannot be imported in a CommonJS module" message, that means globals: true got dropped from vitest.config.js — fix that and re-run.

```

Approxiamte run-times:

Last updated: 10/7/2026, 12:50 PM (commit 95)

| Category | Time | Where it runs |
| -------- | --------- | ------- |
| Unit | 1.93s | Local |
| Integration | 8.89s | Local |
| End-to-end | 46.4s | Local |

10/6/2026, 11:08 PM (commit 92)

| Category | Time | Where it runs |
| -------- | --------- | ------- |
| Unit | 2.67s | Local |
| Integration | 12.88s | Local |
| End-to-end | 41.5s | Local |

10/6/2026, 10:12 PM (commit 90)

| Category | Time | Where it runs |
| -------- | --------- | ------- |
| Unit | 7.72s | Local |
| Integration | 17.31s | Local |
| End-to-end | 56.04s | Local |

## 2.5 Coverage achieved:

| Test type | Tool | Coverage |
| -------- | --------- | ------- |
| Unit | "run with coverage" button in Pycharm | 100% |
| Integration | "run with coverage" button in Pycharm | 100% |
| Combined (overall) | "run with coverage" button in Pycharm | 100% |

## 2.6 Plan vs implementation

| What the plan called for | What you actually shipped | What blocked you / what you'd add next |
| ------------------------ | ------------------------- | -------------------------------------- |
| Testing password hashing functionality in-depth (unit testing)| General testing for security of the application (cookies, etc.) using integration tests | It was difficult to test the password hashing functionality on its own, but we managed to add a test that created a demo password and ensured that it was stored in a hashed format and not as plaintext. Testing general security details of the app through implementation tests are more general and large-scale. Next, we would add testing to ensure that a user can log in with the same account credentials that they created an account with in-depth. |
| Testing that pages load correctly in general (information retrieved successfully from database) | Testing for many different API routes (GET, PUT, POST for profile & trails routes) | It was difficult to figure out how to use JavaScript to go through the loading of pages like an actual user. It was easier to simply send requests to the backend with different requests and verify that the correct type of information was returned. Next, we would research how to simulate an actual user navigating through the application to test more thoroughly. |
| General functionality testing for the user to add friends and message others | Testing that certain components of the app were persistent in terms of friends added (ensuring that adding a friend strips the + sign next time the list is loaded, etc.) | It was much easier to test that certain components of the page had changed after the “user” had done certain actions, rather than conceptually seeing if the user has a certain other user as a friend or not. Next, we would add a way to check if the database has valid information storage for relationships between users. |



## 3 - Reflection

1. What did your tests catch that you missed before? (Concrete bug, please.)
* When we ran some of the e2e tests, we found an error that said, “__ page has no critical/serious violations”, which means that there was an accessibility violation with one of our pages. Before writing and running the tests, the application worked well; however, the error that we got revealed that we were missing certain elements on the page, such as buttons or proper image descriptions. Because of this error, this means that users who may rely on screen readers may not be able to access these features and use them. With the help of our test cases, we were able to identify this issue, since we would’ve never noticed this just by looking at the application ourselves. 


2. What was hardest to test, and why?
* The two hardest components to test were the JSON database and the user profile unit tests. The user profile was difficult since we had to create a mock of multiple things, such as the database, at the same time. If any of the mocks were set up incorrectly, it would cause the whole test to fail with a 401 error. In this case, when creating the user profile test cases, the file path was incorrect, causing all the user profile test cases to fail. This happened because the file path in our mock was incorrect, and instead of using a fake version of the database, the test used the real one. Since the path was wrong, the mock never loaded, so the real authentication middleware ran, saw no login cookie, and blocked every single request. This was difficult to debug since the application worked fine and the tests were broken.


3. What test would you add next if you had more time?
* Perhaps adding tests that mainly focus on user action instead of the system itself. For example, we might want to add a test about the user login page to make sure the user inputs a valid email address, also testing that the username and password meet our standard, etc.

4. Where did Claude help — and where did it get things wrong?
* We used Claude to give us an idea of what to test and examples of test cases we can implement. With that, we were able to use Claude to help write specific test cases and run them successfully. However, we ran into multiple problems with Claude since it did not know our program fully. Claude would give us an example of a test case that did not match up with our program and was also not a feature in our application, making it somewhat difficult to get an idea of what test cases we should tackle. That being said, after some time, we were able to create test cases that fully matched our code with the help of Claude 

