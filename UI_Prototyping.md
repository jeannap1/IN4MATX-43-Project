# General UI / Iteration:

<img width="839" height="600" alt="Screenshot 2026-05-27 130122" src="https://github.com/user-attachments/assets/335f3bb8-9855-4814-aa9f-8de183d06e16" />

This is the welcome page for our application. Since it is a hiking app, we wanted to go for a nature-like vibe that contains real photos of people on trails. As you can see, right below our app's name, there is a get satred button that will lead us into the login page. Like most applications, the three buttons on the top right corner will also us to exapnd our ideas and resources to first time users or frequent users.

<img width="1270" height="907" alt="image" src="https://github.com/user-attachments/assets/9d547f2e-93f2-4138-9c46-dee112085557" />

This is an early draft of the welcome page that we designed in Figma. It follows the same general structure as the final design, as it features a minimalist design with the background being of a hiking trail, and with buttons and actual UI elements in the foreground.

<img width="836" height="598" alt="Screenshot 2026-05-27 131302" src="https://github.com/user-attachments/assets/84ed0584-094e-4851-a666-25af74ba2636" />

After the user clicks the 'Get started' button, it will directly lead the user into the login page. There are two options: sign in or create an account. Users are encouraged to make an account so that they are able to keep track of their data and activites within the app. With that, they can receive alerts from people and trail recommendations. 

<img width="1268" height="900" alt="image" src="https://github.com/user-attachments/assets/118d5da5-9689-4250-9d3e-7099d9bc77bc" />

This is an early draft of the Login/Create Account page that we also designed in Figma. The new page is an improvement over this one, as this iteration featured the main Login/Create Account UI, but lacked the interesting background that represents GoingOutside.

<img width="837" height="593" alt="Screenshot 2026-05-27 131548" src="https://github.com/user-attachments/assets/1be27c9b-7f3f-4cf8-b3e6-3b0a012d0f8e" />

After the user makes the account, it will directly lead them to the homepage. In this case, the user signed into the account and is welcomed by the app. There, it shows any recent conversations and also most recent hikes. There are also a couple options the user can do such as go to contacts, their profile, or go on a new hike. In addition, there is also a live map of friends that the user connected with, so if one of their friends were on a hike, they are able to see that.

<img width="835" height="595" alt="Screenshot 2026-05-27 131953" src="https://github.com/user-attachments/assets/7868e4fc-39d8-418a-b115-a18c36bb18c9" />

Here is an example of what the user would see if they pressed the 'New hike' option. There, the user is abke to see the time, distance, and pace, as well as the map of the hiking trail. In addition, the user is also able to see any friends that are on the trail or friends that they are with. 

<img width="1204" height="856" alt="image" src="https://github.com/user-attachments/assets/479047d3-0c92-49cb-9d6f-a8a849a35635" />

Here is an example description of a trail that a user might see when browsing through the map for GoingOutside. It features easy-to-read details about the trail's specifics, such as time, calories, pace, elevation, distance, and number of steps taken on the trail.

<img width="1194" height="853" alt="image" src="https://github.com/user-attachments/assets/af70bae7-5898-4fca-983a-f9eb9eecce76" />

Here is the final design for the Friends list, where user can identify friends and see notifications sent to and from the user's friends. Users will have access to a notification bar on the left side of the screen as well, allowing them to instantly see if anything requires their attention.

<img width="1124" height="799" alt="image" src="https://github.com/user-attachments/assets/1a4a875c-1752-4de8-81b1-7260a8a462d9" />

This is an example menu that a user can see when they select a person to add as a friend. It displays the person's bio such that the user can determine if this person aligns with their interests, and allows the user to add them as a friend easily.

<img width="1123" height="799" alt="image" src="https://github.com/user-attachments/assets/5578fb32-c103-42ad-9570-03877f85e593" />

This is the confirmation screen that a user sees when they have successfully added a friend. It communicates to the user that they have successfully added this friend and that the connection has been made on the backend. The design is clear and simple, reminding the user of the person they just added as a friend and communicating that the transaction was successful.

<img width="542" height="461" alt="Screenshot_2026-05-26_at_9 37 11_PM" src="https://github.com/user-attachments/assets/fac5b66a-2da5-4609-9857-8be78092eb71" />

This is the general UI for the Messages page, allowing users to communicate with each other easily.

<img width="1063" height="652" alt="Screenshot_2026-05-27_at_10 38 30_AM" src="https://github.com/user-attachments/assets/4b08066f-5222-4379-9200-9c903483321f" />

This is the general UI for the Map page, allowing users to browse hiking tails and see others who they can connect with.

## Brainstorming

Here is a quick sketch of our general ideas as to what the UI should look like, before we started implementing it on Figma:

<img width="1215" height="1620" alt="IMG_6017" src="https://github.com/user-attachments/assets/32fbd3c4-6fb1-4b3d-ab06-93f9bb84c1ff" />

# Heuristics:

**Visibility of system status:**

After the user has pressed certain buttons that perform actions, the UI will display when it is processing the input on the backend, such as saving preferences from the user’s settings page, displaying a loading symbol when changes have not yet been synced to the database. This helps to let the user know that they should not close out of the app if they want their changes to be saved. Additionally, all of the user’s preferences that they had stored previously in their settings will be reflected on the page. For example, if the user has already specified their min/maximum distance to see other users, those numbers will be displayed on the page in the text boxes for the user to edit. If the user has stated that they would like their location to be shared, the checkbox next to “Share location?” will have a checkmark in it, that the user can then toggle to update their location sharing preferences. 
When a user starts a hike, a small notification badge appears showing 'Active Hike' status. If the internet connection is lost during the hike, a yellow warning icon displays at the top of the screen to alert the user. Once the connection is restored, the icon disappears and a brief confirmation message states 'Data synced successfully.' This ensures users always know the current operational state of their hike and whether their data is being saved properly.

**Match system words to the real world:**

For the pages where users save certain information, the general UI (such as user’s displayed preferences) represents how the backend of the application is configured to handle this user in general. For example, if “Share Location” is off, the application will sever the connection to send the user’s location to other nearby devices in order to alert them of the user. The specifications outlined in this page represents how the actual application internally will configure sharing of data and sending of information across to other devices.
The difficulty levels on trails use familiar hiking terminology such as 'Easy,' 'Moderate,' and 'Difficult' rather than technical classifications. When sharing location status, the app uses phrases like 'Share my location with nearby hikers' instead of 'Enable geolocation broadcast.' Notifications use language hikers understand, such as 'You have reached the one mile marker' and 'Elevation gain: 300 ft' rather than technical backend terminology. This makes the interface intuitive for users without requiring them to learn app specific language.

**User control and freedom:**

Through the settings page, the user will have the ability to specify what their preferences are, such as if they want to share their location/preferences to other users, and how far away/close they want other users to be displayed to them. This page allows the user high customizability, allowing them much freedom over how the application uses their data and how the app is tailored to their needs. For example, if a user wants to break out of their comfort zone, try far-away trails, and therefore only have other users displayed to them that are far away, they can specify that on this screen, ensuring that GoingOutside is tailored to their exact needs.
If a user wants to pause their hike without ending it, they can select the pause button to temporarily stop tracking without losing their session data. At any point during an active hike, users can cancel and return to the map screen without the data being saved, giving them the freedom to experiment without commitment. Users can also customize which information appears on their active hike screen (time, pace, elevation, etc.) so they only see metrics relevant to them.

**Consistency and standards:**

Different pages on GoingOutside have similar design decisions and consistencies with each other. For example, the Profile, Map Settings, and Map pages all have the same font as each other as they are internal pages that share similar functionality. They also share the same general color scheme as the Login/Create Account pages. Additionally, there is consistency within the page, with all alike options having the same general format. For example, all checkbox options display a gray unfilled box next to their description, with a green checkmark inside if the user has selected that option. This makes it very clear when a user selects certain preferences, and allows for visual cohesion across different pages. 
All action buttons throughout the app use the same rounded rectangular shape and blue color scheme. Every page with user input displays the 'Save Changes' button in the same location at the bottom right. Text fields for entering information maintain consistent padding and border styling across sign in, account creation, and settings pages. Menu navigation appears in the same location on every internal page, creating a predictable layout that users can rely on.

**Error prevention:**

For pages where a user inputs specific information, if a user has made changes and attempts to exit the page, the UI will include a warning message asking the user if they want to save their changes upon exit. The user then has the option to either save their changes and leave the settings/account page, or not save their changes and revert them back to how they were upon entry to the page. This gives the user increased protection against forgetting to save their changes. Additionally, for every page in which the user can set information that should be saved, there is an additional “Save Changes” button above the exit button, reminding the user that they should save their changes before navigating out of the page.

Additionally, for the Profile page, when the user attempts to edit one of the text fields (such as Name, Email, Bio, etc.), the other text fields will be grayed out and inaccessible until the user finishes editing their current field. This prevents errors occurring from the user attempting to save multiple fields at once, causing multiple writes to the database, and simplifies the user’s control over this part of the application, preventing mistakes.

On the Settings page, if a user enters a minimum distance that exceeds their maximum distance, the system will not allow them to save these conflicting values and instead displays an inline warning explaining the issue. During account creation, the email field validates in real time so users receive immediate feedback if they enter an invalid format. The app also prevents users from creating duplicate usernames by checking availability as they type, eliminating the need to complete the entire form before discovering the username is taken.

**Recognition rather than recall:**

For nearly every text box where the user can enter information, there will be suggestions included in the UI that pop up below the text field, based on what the user has entered before. For example, for the Sign In page, when the user clicks on the “Username” field, a list of usernames that the user has entered before will appear below, allowing the user to select from these usernames for ease of use. This functionality will not be available for sensitive fields, such as the password, but will be available on others, such as Min/Max User Distance on the Settings page, allowing users to recognize previous distances that they had entered and reset certain parameters to their previous state.
On the Settings page, when users modify their preferred distance range, previously entered values appear as suggestions in a dropdown menu so they can quickly return to a previous setting. When a user opens the Contacts page, their five most recently messaged friends appear at the top, eliminating the need to search through their entire contact list. The trail recommendation page displays color coded trail names based on difficulty level that users have previously completed, making it easy to recognize which types of trails match their experience level.

**Accelerators:**

For the user's convenience, our app shows the users the most recent conversations they had with another user. This makes it easy for the user to identify and locate any conversation without having to enter the contacts page. Other accelerators consist of a recommendation page that allows users to quickly find any friends or recommended hiking trails based on location, mutuals, and previous hiking trails (this may include top trails and friends). In addition to the trails, each trail is color-coded differently to indicate the level of difficulty, so the user can immediately identify the difficulty without having to go to another page. When a person is on a trail, for every mile, the application is going to alert the user that they have reached the one-mile point with their time, pace, and elevation. For safety, the location of the hike is also going to alert the user if there are any bad weather conditions, so the user can pack an umbrella or a jacket before heading to the trail. Our application is also going to implement a GPS, where the user does not need to constantly look at the software, but instead can listen to a voice-guided navigation. Other features consist of live sharing for easier access to local trails and friends, a help button when there is an emergency on the trails, and quick trail stats such as steps, calories, and distance. 
On the homepage, a 'Quick Start' button allows experienced users to immediately begin a hike on their most recently completed trail without navigating through the trail selection process. A favorites or bookmarked trails section allows users to save trails they frequently hike and access them in one tap. Users can set default preferences that automatically populate each time they start a new hike, such as preferred distance range for viewing other hikers, eliminating repetitive data entry for regular users.

**Minimalist design:**

The overall design of the pages is very minimalist and not overly complex, having soft tones of blue, green, and brown to represent the app’s goal of helping users find other hiking buddies. We have also tried to minimize the amount of pages that the user needs to navigate through in order to achieve certain goals, making the app overall very accessible and user-friendly. Each page is accentuated with simple geometric drawings of trees and rocks, reminding users of the app’s main purpose and giving the app a sense of identity without overstimulating the user.
The active hike screen displays only the essential tracking information (time, pace, distance, map) without cluttering the interface with extra statistics or advertisements. Secondary information like elevation gain and calorie burn are hidden in a collapsible menu rather than displayed prominently. The settings page uses a single column layout with generous spacing between options, making it easy to scan and reducing cognitive load when managing preferences. Each page contains no more than five primary interactive elements, ensuring users are not overwhelmed by choices.

**Help users recognize and recover from errors:**

For every page in which something can go wrong due to faulty user input or external factors such as network connection, the user will be given a notification explaining what has gone wrong and what can be done to fix it. For example, on the Create Account screen, if the user enters an email/username that is already used by another user, an error message will appear next to the text field stating clearly that this username has already been chosen by another user, and telling the user to pick another. When the user navigates to the main Map screen, if there is no proper internet connection for the backend to load the map and load other users, an error message will display telling the user that they have no internet connection. Alongside the error message will be a button allowing the user to reload the map once they regain a stable internet connection.
If a user attempts to share their location but GPS is disabled on their device, an error message appears stating 'Location services are turned off' with a button that directs them to device settings to enable GPS. If a hike is interrupted by poor signal and data fails to upload, users receive a notification explaining the issue and a 'Retry' button to resend the data once connection improves. On the settings page, if a user tries to set their minimum distance to a negative number, the field turns red and displays 'Distance must be a positive number,' preventing the invalid entry from being saved.

**Help and documentation**

For the Settings/Profile pages, on each field where the user needs to enter some text or select some preference, the user will be able to hover over the field name to obtain a description of what the field/setting is. This will allow for there to be complete transparency between the user and the application regarding sharing data, displaying information, etc, and allow the user more control over how they customize their experience with GoingOutside. A help icon appears next to complex settings like privacy levels and data sharing options, and clicking it displays a brief explanation of what the setting controls and why a user might want to enable or disable it. On the active hike screen, a question mark icon in the corner opens a tutorial showing what each metric means and how to interpret pace and elevation changes. New users who log in for the first time see a guided walkthrough highlighting key features, with a 'Skip' option for experienced users who want to jump directly to the app.

