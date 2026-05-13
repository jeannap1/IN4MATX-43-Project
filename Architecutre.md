#**Overall Architectural Summary**
“GoingOutside” is a social platform for users who are interested in hiking, and allows them to connect with other people with this interest. This includes finding nearby hikers with location services, messaging each other, and finding community trail events and recommended trails by other hikers.
Our software is going to run on the web browsers, and the part where the user interacts with. It is going to show a map with all hikers who have their location services on and are near the user, allowing the user to filter and set distance ranges, and handle messages and chat. Users can also browse recommended trails from other hikers, including other trails recommended by friends or hikers nearby. They are also able to browse trending trails based on reviews and previous hikers' comments. 
All of our components are going to be run on AWS. This includes notification services (the user receives notifications on messages, hiking recommendations, and hazardous alerts like if there is a nearby fire), location (respects if the user has location services off and the user’s freedom to provide a specific range), messaging (handles direct messages from other hikers, blocked users cannot see messages, and stores message history), users (this includes storing bios, hiking trials likes, and other preferences the user set), and also the database for storing user profiles, hiking trails, and other data. Storing personal data like friends, messages, and other personal information will not be shared by anyone, and it will never be exposed by anyone on the internet. 
As for the connectors, we are going to utilize HTTPS, which is going to be used for most actions: user login, profiles, filter settings, finding nearby hikers, and accessing locations for recommended hiking trails. All of this data will be going over to HTTPS by sending a JSON payload, and the server processes this and sends back a JSON response based on what the user sent. It is going to be the standard back-and-forth communication between the server and the client. As for the location and messaging, we are going to utilize WebSocket for live maps and live messaging. This is because location and messages need to be consistently refreshed multiple times for any updates and such, so using WebSocket will allow users to see live locations and real-time messages. 
Since our app is about hiking and finding users who are interested in this activity, we want to design our app to have a ‘nature’ vibe to it. We want to keep it minimalist yet eye-catching to the users by including trees, mountains, and other elements; our color palette is going to consist of greens, browns, blues, and other natural colors rather than bright, electric colors. The benefit of this design is that users will not have a hard time navigating through the app, and provide user freedom. Adding small graphics such as mountains and trees will also give off the nature vibe that we are going for, matching our app theme. For the code, we want to separate the backend into different sections (messaging, user, location, notifications, etc) that will do their job separately. The benefits of this are that if one part of the services crashes, it can be fixed without having to worry about another service. Additionally, we want to maintain a client-server style that handles all the logic and data. One of the biggest benefits of this is that privacy rules are enforced, which blocks hackers from modifying the app. 
With respect to your project requirements as documented by your specification document (i.e., HW1), describe your envisioned architecture in terms of its components and connectors, its design style(s), and how everything fits together. For each component, describe the key functionalities. For each connector describe the data that are communicated. For each design style, describe how they are used and the key benefits that that style brings to your project. Describe where each component will run (e.g., on a mobile device, on a server, in an AWS cloud). 
#**Platforms**
We want to focus our software on being compatible with web browsers. The front end of our application will run as a web application that works on any device: Windows, Mac, Chromebooks, etc. The benefits of running it as a web application are that users don’t have to download the app, and there are no download requirements. In addition, our code base covers the usability for all platforms (like Windows and Mac). However, the drawbacks of this are that it may not be very convenient since this application only works on web browsers. In addition, there might be some trouble with offline and performance issues since web applications require applications to work online only. Since most users are used to using apps, there might be less access to device features that the users are used to using. Once we successfully implement the website, we will make a mobile app for our application.
Allows more useful features, like location sharing during hikes
This is harder to implement since the tech stack is a little more complex
Backend should remain unchanged
Specify on what platforms (e.g., hardware categories, operating systems, runtime frameworks) the different parts of your system will run. Provide an analysis of the benefits and trade-offs of each of those choices.
Programming Languages
Choose the programming languages that will be used by each part of your system. Provide an analysis of the benefits and trade offs of each of those choices.


Frontend:
JavaScript
Benefits:
Works well with HTML/CSS, which is needed for webpages
Easy for AI to generate decent code since HTML/CSS/JS is very popular
Developing JS apps is faster since JS is easier to use
Drawbacks:
Type related bugs may be harder to diagnose with JS
JavaScript has many different functions and events that are often unintuitive, making it necessary to consult documentation more often than other languages.
React
Benefits:
Using React alongside JavaScript/TypeScript is the industry standard nowadays for creating websites, so we will have access to much documentation.
Because nearly all modern websites use React, AI agents like Claude will be able to work with it more easily due to an abundance of information on how it is implemented and used.
React is much easier to use than native HTML/JavaScript/CSS as its component-based system lends itself to increased functionality and ease of use.
Drawbacks:
Because React is component-based, using AI agents could result in problems as one small problem with the structure of components could cause some parts of the website to function incorrectly. In React, if a top-level component is rerendered, all bottom components are also rerendered. If the AI has the wrong ordering for even one component, we could run into fundamental structural issues that would cause us to have to rewrite the component tree (such as one component causing a rerender of another when it shouldn’t, resetting data).
Backend: Python
Benefits:
Python is one of the easiest programming languages to use and is extremely high-level. This will reduce the actual volume of code that needs to be written.
Because Python is used almost everywhere, similar to React/JavaScript, AI agents will be able to use it easily.
Python has access to HTTP-based libraries that allow for the retrieval of data. These libraries can interface with the JavaScript-based frontend nicely;
Python is used a lot in tech stacks for the backend alongside JavaScript-based frontends, so AI agents will be able to use it alongside JavaScript/React easily. There also will likely be much documentation on how to use it
Drawbacks:
Python is slow compared to other lower-level languages like C++ or Java. This shouldn’t be much of a problem, however, because the backend won’t be doing too much computation, just making protocol requests to the database and back.
Python does not have static type checking, which leads to increased runtime errors. For example, it is very easy to accidentally pass the wrong variables to a function or use the wrong types. These errors would only present themselves when running the program.
Communication Protocols
Describe what messages need to be sent and/or requested from each component or part of the system to other components or parts of the system. Define how those messages will be sent (e.g., HTTP requests, remote procedure calls (RPC), TCP sockets, UDP sockets). 


Messages will be sent between the client and the server using HTTP / REST API. Python will use FastAPI on the backend to handle POST and GET requests from the database. Requests need to be sent frequently from the client to the server, and the server needs to also respond to the client in order to give it information relating to users. The client will often need to make POST requests to update information in the main database, such as users’ account/settings information (specifications for being notified of other potential hiking partners, whether or not to enable location sharing, etc). The client will also need to make frequent GET requests to retrieve information (such as the IDs of all users within a particular range of another user, information about certain users that the client wants to message, etc).
Examples of Component 
Map UI
Shows people with similar hiking goals who are within a certain city or radius
Users may request to contact other users on the map by tapping on their icon
User Database
Stores key information (name, authentication details,bio,  location, hiking goals, etc.) 
Is connected to every other component to share necessary information 
User Account
Accessed using username/password
Requires users to add a name, a city or nearby location, with optional hiking goals and bio
Enables users to communicate with other users using a chat feature.

Functions and Connector Communications
For each of the use case flows that you described in your specifications document, give an example of the functions (on a component) that handle each part of the overall computational workflow, and examples of the data that is communicated in each step (across a connector). 
Users will be able to specify a range around which they will be notified of other users who match their interests. For example, if a user sets a distance of 5 miles, they will be notified about people who are within the 5 mile radius. Users can also optionally specify a minimum distance, within which they won't be notified of any users inside that area.
Basic Flow:
openSettings() -> void: Navigates user to settings/account page
saveUserAccountData() -> void: Sends the user’s settings/account data (updated to only request users between 3-20 miles away) to backend to store in database
openMap() -> void: Navigates user to map page
getUsers(UserInfo info) -> List<User>: Requests a list of users from the database that fall within the user’s requirements (between 3-20 miles away) when the main user pulls up a map
Alternate Flow:
openMap() -> void: Navigates user to map page
getUsers(UserInfo info) -> List<User>: Requests a list of users from the database that fall within the user’s requirements (up to 20 miles) when the main user pulls up a map
openSettings() -> void: Navigates user to settings/account page
saveUserAccountData() -> void: Sends the user’s settings/account data (updated to only request users up to 20 miles away) to backend to store in database
openMap() -> void: Navigates user to map page
getUsers(UserInfo info) -> List<User>: Requests a list of users from the database that fall within the user’s requirements (up to 20 miles away) when the main user pulls up a map. Returns a list of users that meet the specifications
Exception Flow:
openSettings() -> void: Opens the settings/account menu 
saveUserAccountData() -> void: Attempts to send the user’s settings/account data (updated to only request users above 20 and below 10 miles away) to the backend to store in the database. Throws an error due to the user entering invalid parameters into the settings form.
displayError() -> void: Displays an error on the user’s screen, in this case informing the user that maximum distance should be greater than minimum distance
Users will be able to subscribe to multiple different hashtags.
Basic Flow:
saveHashtags(userID, input): A function will ask users for inputs of their hashtags, and also checks if the hashtags user input are validated.
showCommonHashtags(userID): A function will show others who share common hashtags.
Alternate Flow:
saveHashtags(userID, input) will ask users for inputs, and later check if hashtags are validated. User only input one hashtag in this case.
showCommonHashtags(userID)  will show others who share common hashtags.
User finds it hard to connect to others, then choose to add more hashtags by calling saveHashtags(userID, input) again.
showCommonHashtags(userID) will show others who share common hashtags.
Exception Flow:
saveHashtags(userID, input) will ask users for inputs, and later check if hashtags are validated. User only input one hashtag in this case.
showCommonHashtags(userID)  will show others who share common hashtags.
deleteHashtags(userID, hashtag) allows users to choose their existing hashtag to remove. In this case user wants to remove his only hashtag.
ZeroHashtagException(): An error message will occur because all users should have at least one hashtags.
Users will be able to add bios to their profile, describing themselves and their interests.
Basic Flow: 
openProfile() -> void: A function that opens the profile webpage.
allowBioChange() -> string: A function that generates an input box for the user upon clicking a “change bio” button. The function forwards whatever was typed and sends it to the backend when the user clicks a “save changes” button.
changeBio(string) -> void: A function that takes a string input from the UI and replaces the user bio in the database with the string.
Alternate Flow:
Same as above, but the user might change their bio not because they are new, but because they aren’t getting enough friend requests.
Exception Flow:
openProfile() -> void: A function that opens the profile webpage.
allowBioChange() -> string: A function that generates an input box for the user upon clicking a “change bio” button. The function forwards whatever was typed and sends it to the backend when the user clicks a “save changes” button.
BioSizeLimitException() -> void: If the bio exceeds a certain amount of characters, this function creates a warning message showing the character limit.
Users will be able to enable filters to search for other users with specified interests or qualities in their area.
Basic Flow:
openSettings() -> void: Navigates the user to the settings/filter page
saveUserAccountData() -> void: Sends the user’s settings/account data (updated to only request users between 3-20 miles away, who only love long hikes) to backend to store in database
openMap() -> void: Navigates user to map page
getUsers(UserInfo) -> List<User>: Requests a list of users from the database that fall within the user’s requirements (between 3-20 miles away, love long hikes) as the main user has opened the map page
getUserData(UserID) -> UserData: Requests information about a specific user displayed on the map from the backend to display on-screen; requests using user ID that was previously sent to the client
sendFriendRequest(UserID) -> void: Sends a friend request to a specific user based on ID; sends request to backend which saves info in database and sends it to the other user’s client
sendMessage(UserID, string) -> void: Sends message (in this case, “Hello, nice to meet you!”) to the specific user based on ID; sends request to backend and saves conversation contents into a part of the database
Alternate Flow:
openSettings() -> void: Navigates the user to the settings/filter page
saveUserAccountData() -> void: Sends the user’s settings/account data (updated to only request users between 19-20 miles away, who only love long hikes, play tennis and the piano) to backend to store in database
openMap() -> void: Navigates user to map page
getUsers(UserInfo) -> List<User>: Requests a list of users from the database (that fall within the user’s aforementioned requirements) as the main user has opened the map page
getUserData(UserID) -> UserData: Requests information about a specific user displayed on the map from the backend to display on-screen; requests using user ID that was previously sent to the client. In this case, because the user’s requirements are so specific, no users are returned from the database.
displayWarningMessage(string) -> void: Because the user has such narrow requirements such that no corresponding users can be displayed, this function will display a warning message on-screen stating that the user should broaden their requirements to find more users.
The user follows the above steps once more, except they specify only the requirement for users between 10-20 miles. The getUserData function returns 10 users to be displayed on the map.
sendFriendRequest(UserID) -> void: Sends a friend request to a specific user based on ID; sends request to backend which saves info in database and sends it to the other user’s client
sendMessage(UserID, string) -> void: Sends message (in this case, “Hello, nice to meet you!”) to the specific user based on ID; sends request to backend and saves conversation contents into a part of the database
Exception Flow:
openMap() -> void: Attempts to navigate user to map page. An exception is thrown as the map cannot be displayed due to the user having no internet connection. A blank map is instead displayed.
displayErrorMessage(string) -> void: An error message is displayed telling the user that they have not connected to the internet.
As part of our emphasis on privacy controls, users will be able to block other users, preventing any sort of further interaction.
Basic Flow:
searchUser() -> User: This function allows the user to search for a user by name, id (only available if the user interacted with them) or by phone contacts (if integration exists). If a user is clicked, this shows a menu that allows blocking always, while allowing friending/viewing profile if have each other’s contact info or have communicated on the app.
blockUser(User) -> void: This function adds the inputted user to the list of blocked users for the user who requested to block, which will prevent any chat communication and remove friend status if it's there. The blocked user will also no longer be able to see the user who blocked and their bio them if they attempt to search them or see them through the map.
Alternate Flow:
viewProfile() -> A user can view the shortened profile of another user through group chats or through maps. The shortened profile has a button for blocking that user.
blockUser(User) -> void: This function adds the inputted user to the list of blocked users for the user who requested to block, which will prevent any chat communication and remove friend status if it's there. The blocked user will also no longer be able to see the user who blocked and their bio them if they attempt to search them or see them through the map.
Exception Flow:
searchUser() -> User: This function allows the user to search for a user by name, id (only available if the user interacted with them) or by phone contacts (if integration exists).
FailedConnectionException(): If any data fails to load from the database within a given time, this exception appears.
Users will also be able to limit when and where their location is shared, preventing other users from seeing their location at any time.
Basic Flow:
openSettings() -> void: Navigates the user to the main settings page
openLocationControls() -> void: Navigates the user to the Location Controls section of settings
saveLocationControls() -> void: After the user has specified that they would not like their location shared, and they have pressed the Save & Exit button, this function will save their location controls info to their account in the main database.
displayMessage(string) -> void: A message will be displayed on screen (in this case, notifying the user that “Your location will no longer be shared to other users”).
openSettings() -> void: Navigates the user to the main settings page
Alternate Flow:
openSettings() -> void: Navigates the user to the main settings page
openLocationControls() -> void: Navigates the user to the Location Controls section of settings
saveLocationControls() -> void: After the user has specified that they would only like their location shared during the day, and they have pressed the Save & Exit button, this function will save their location controls info to their account in the main database.
displayMessage(string) -> void: A message will be displayed on screen (in this case, notifying the user that “Your location will no longer be shared to other users between 8:00 PM - 6:00 AM”).
openSettings() -> void: Navigates the user to the main settings page
Exception Flow:
openSettings() -> void: Navigates the user to the main settings page
openLocationControls() -> void: Navigates the user to the Location Controls section of settings
saveLocationControls() -> void: After the user has specified that they would only like their location shared during the day, and they have pressed the Save & Exit button, this function will attempt to save their location controls info to their account in the main database. However, because the user has a weak internet connection, this function will throw an error because it is unable to connect to the database.
displayErrorMessage(string) -> void: An error message will be displayed on screen (in this case, notifying the user that “Your location preferences cannot be saved due to poor internet connection. Your previously saved preferences will continue to be used.”).
Users will be able to report inappropriate or unsafe behavior, and if a user has been reported too many times recently, software moderators will verify that. If true, there will be an alert shown on their file which the user themselves and other users can all see.
Basic Flow:
submitReport(userID, target_ID, reason) allows users to reports other users’ improper behavior. 
validateReport(reason) on software moderator side allows moderators to check the correctness of a report.
saveReport(target_ID) saves the report into a user’s account information
Alternate Flow:
submitReport(userID, target_ID, reason) allows users to reports other users’ improper behavior. 
withdrawReport(userID, report) allows users to withdraw a report before software moderators handles it.
Exception Flow:
submitReport(userID, target_ID, reason) allows users to reports other users’ improper behavior. 
FailedConnectionException() returns an error message because of no internet connection.
Users will be able to see alerts related to nearby areas, such as forest fire or suspicious people nearby. In this way they can escape from potential danger.
Basic Flow:
createAlert(location, reason) on the system side will create alerts on specified location.
showAlert(userID, location, reason) will show alerts on users’ homescreen if users are close to the location of alerts.
cancelAlert(alert) will cancel the alert if that issues is already solved.
Alternate Flow:
createAlert(location, reason) on the system side will create alerts on specified location.
showAlert(userID, location, reason) will show alerts on a hiking location if the user clicks/hovers on it. These can include trail closures or hazardous weather/wildlife.
cancelAlert(alert) will cancel the alert if that issues is already solved.
Exception Flow:
showAlert(userID, location, reason) and cancelAlert(alert) takes place at a very close time, so the user receives alert but there’s actually nothing happening at that time.
		
Prototype Implementation
Start to create a prototype implementation. We will not be evaluating this prototype at this point, but we are asking you to reflect upon what you have learned from this experience. For example, at this stage, you may wish to create a stub client (e.g., no UI, just a function that could be called in a loop) that sends data to a server, which mostly just receives messages and does something with that. These functionalities and communications can be mostly faked for now, just to get some experience with the platforms, technologies, the data that should be sent, etc. Document your experience doing these prototypes, anything that you learned from the process, any challenges that you encountered.

