# 1.1 Scope:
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

# 1.2 Quality Goals:
* No critical bugs with the process of the user signing in and viewing the main map
* Details are accurately saved into the database (e.g., user’s account settings, username/password)
* Zero exceptions in the happy & alternative paths for the app
* Main map of hikes/users loads in under 500 ms
* At least 80% of calls to the local (prototype) database succeed
* Location must update every five seconds to ensure a clear location
* Message delivery time should be less than or equal to 1 second
* For the trail recommendations, trails should load in under 3 seconds. When filters are applied, recommendations show up quickly
* When a user revisits a past hike, the app must remember where the user left off and restore the user's last position

# 1.3 Risks & Priorities
| Area | Why it's risky / costly | Priority (H / M / L) |
| ---- | ----------------------- | -------------------- |
| Making multiple requests to the database in a short timespan | Possible data corruption, failed requests | M |
| Loading information from the map (hikes, other users) | This feature could be fragile due to one or more calls to the database needing to be made; this is an essential component of our application | H |
| Ensuring that the user settings of the minimum/maximum viewer distance/location sharing are functional | Security concerns, privacy is a large selling point for our application | M |
| Messaging system and ensuring users can connect and message other users. | Messages are not sending/loading, appearing late, and are disappearing from chat. Users need this to be able to communicate - this is a core feature | H |
| Search functionality - allows users to search for hikes/trails, other users, and events | Broken or slow search could make it difficult for users to find hikes, trails, and other users. Without this, navigating the app may be more difficult. | M |
| Ensuring that different pages (routes) load relatively quickly | Pages loading slowly makes GoingOutside look unprofessional, and could cause frustration for users | L |

# 1.4 Strategy:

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

# 1.5 Environment & assumptions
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

# 1.6 Team roles
| Member | Owns which test categories / components |
| ------ | --------------------------------------- |
| Jiaqi Jing | Write test assumptions and Test Coverage Review |
| Karl Klaffenbach | JSON database unit tests, measuring test metrics |
| Jeanna Park | User profile unit tests - loading, sign in, updating, etc |
| Akilan Paramasivam | Coding unit tests and integration tests |
| Ronald Wen | Improving and refining tests for optimal test coverage |

