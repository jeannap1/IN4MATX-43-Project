# Software Name: GoingOutside

## Team Members (along with student ID)

Jiaqi Jing (jjing5 / 29472947)

Karl Klaffenbach (kklaffen / 52619040)

Jeanna Park (jeannap1 / 24173147)

Akilan Paramasivam (akilanp / 30269373)

Ronald Wen (ronaldmw / 46986686)

---

# Executive Summary

GoingOutside is a social application that serves as a Find My for discovering people nearby with shared interests, hobbies, and passions. The app is geared toward everyday users who wish to find their community and connect with others who share similar interests. The goal of this app is to allow users from all over the world to find others in their community, and allow users the opportunity to connect with those they might have otherwise never met. In a world that consists of many things, sometimes people often just want a way to filter and connect with others who share specific interests. This app provides a solution by allowing users to use keywords to filter through nearby users of the app in order to find the people who most closely share their key interests and meet predesignated requirements. Additionally, the application provides pre-made subgroups of common interests that allow users to join this big community, reducing the amount of filtering and searching.

Once a user logs into the application, they will be able to filter and find others in their community who share common interests. If they wish, users may also message others with the correct permissions in order to coordinate meetup spots and discuss topics of shared interest. Users will also be able to "friend" other users, saving them to their contacts. Users will be able to enable easy-to-use privacy features that allow for limited messaging and the ability to turn off location-related data sharing to other users.

---

# Application Context / Environmental Constraints

The app will run primarily on users' smartphones (both iOS and Android devices), but also be available as both a website and executable application on desktop.

For location services, the app will depend on the device having built-in location-sharing tools, which are already present on most modern hardware, though the user will have to grant the application permission to access these features. As privacy features will play a large part in location-sharing, the user will have the option to not share their location to other users through refusing the app's permissions requests. Of course, this means that if users want to be able to share their location to others through the app, their hardware will need to support location sharing.

Because the app is meant to enable communication and contact with other users, the app will need to connect to one of several main servers across the world. The app will need to send and receive data to and from that server in order to access data sent by other users. Devices of users that are near one another will need to communicate through the central server to exchange location and interest data in real-time or near real-time to enable the proximity-based matching features.

---

# Functional Requirements

* **Users will be able to specify a range around which they will be notified of other users who match their interests. For example, if a user sets a distance of 5 miles, they will be notified about people who are within the 5 mile radius. Users can also optionally specify a minimum distance, within which they won't be notified of any users inside that area.**
  * Pros:
    * Users being able to specify a maximum distance allows for enhanced convenience, as they won't be notified of anyone who lives too far away and would be cumbersome to meet up with.
    * Users being able to specify a minimum distance allows users to make an effort to go outside of their comfort zone and meet new people outside of their community.
  * Cons:
    * Users may find it intimidating to have so much customizability, as they wouldn't know what an ideal minimum/maximum range would be to meet the most amount of people who most align with their interests.
    * Users may miss out on potential new friends due to them being just outside their specified distance ranges. For example, if a user specifies that they have a range of 5-20 miles in which to find friends, they might miss out on potential perfect candidates 4 or 21 miles away, even though they would likely be willing to travel those distances as well.
  * Use Cases:
    * Basic Flow:
      * User opens the Settings menu
      * User navigates to the "Maximum User Distance (miles)" field and enters 20
      * User navigates to the "Minimum User Distance (miles)" field and enters 3
      * User exits the Settings menu
      * User now sees other users only within 3-20 miles of their location
    * Alternate Flow:
      * User navigates to map, where they can see other users with similar interests
      * User sees a few users 25 miles away from their location that share their interests
      * User navigates to the Settings page and sets the maximum user distance field to 20 miles
      * User navigates to map, notices that the users they saw before 25 miles away are no longer displayed
      * User scrolls closer to their location on the map, sees users at maximum of 20 miles away
    * Exception Flow:
      * User opens the Settings menu
      * User navigates to the Maximum User Distance field and enters 10
      * User navigates to the Minimum User Distance field and enters 20
      * User attempts to exit the Settings menu, upon attempting to save preferences the app displays an error
      * App asks user to please ensure that the Minimum distance is strictly less than the Maximum distance.

* **Users will be able to subscribe to multiple different interests or hashtags.**
  * Pros:
    * Users can learn multiple different hobbies instead of being stuck to just one.
    * Users can meet more people since they share a wider variety of interests, and can also identify other users who they share multiple interests with.
  * Cons:
    * The map will look more confusing, since it will have to identify what specific hobbies are shared between the users, either through popups or random color-coding.
    * Allowing users to select as many interests as they want could lead to them choosing interests they are only barely interested in, which lowers the quality of meetups that happen through those interests. With only one option, users are essentially forced to choose what they like the most, leading to better interactions.
  * Use Cases:
    * Basic Flow:
      * User navigates to Profile page
      * User inputs several keywords or hashtags into the "Interests" field
      * User navigates back to main screen, sees other users with those same interests
    * Alternate Flow:
      * User navigates to Profile page
      * User only has one interest set
      * User sees only other users with that interest, resulting in very few matches near to them
      * User updates their interests with more keywords
      * User navigates back to main screen, sees more users aligning with their interests
    * Exception Flow:
      * User navigates to Profile page
      * User only has one interest set
      * User attempts to remove that interest
      * App displays error message, stating that all users must have at least one interest stated in order to see other users

* **Users will be able to add bios to their profile, describing themselves and their interests.**
  * Pros:
    * This allows users to provide more depth into their interests, which is important for broader hobbies like "music" or "hiking."
    * Users can better communicate their goals with meeting up, like how much they enjoy a specific hobby, and at what level they can do it.
  * Cons:
    * This allows users to easily lie about themselves or exaggerate their hobbies, eventually rendering this feature useless.
    * Users may find it intimidating to add a bio, leading to empty or nondescriptive bios.
  * Use Cases:
    * Basic Flow:
      * User navigates to their Profile
      * User navigates to "Bio" section
      * User enters descriptive info about themselves
      * User saves changes, allowing others to see their bio
    * Alternate Flow:
      * User has non-descriptive bio section
      * User notices that they aren't receiving many friend requests
      * User updates their profile to better reflect their interests
      * User receives friend requests from more users that more closely match their interests
    * Exception Flow:
      * User has non-descriptive bio section
      * User navigates to Profile section, adds more to their bio
      * User adds too much to their Bio and attempts to save changes by exiting
      * App sends error message, stating that Bio is too long; Bio should be concise

* **Users will be able to enable filters to search for other users with specified interests or qualities in their area.**
  * Pros:
    * Filters make it easier for users to find people who closely match what they are looking for.
    * Filters can reduce wasted time by hiding users who do not share relevant interests or qualities.
  * Cons:
    * Too many filters may make the app feel complicated or overwhelming.
    * Strict filters may prevent users from meeting people they would still enjoy connecting with.
  * Use Cases:
    * Basic Flow:
      * User opens the search/filter page.
      * User selects interests, qualities, and distance preferences.
      * App shows nearby users who match those filters.
      * User views a profile and chooses whether to message or friend them.
    * Alternate Flow:
      * User applies very specific filters.
      * App finds only a few matches.
      * App suggests broadening the filters.
    * Exception Flow:
      * User tries to search without internet or location access.
      * App displays an error message.
      * App asks the user to reconnect or enable location permissions.

* **As part of our emphasis on privacy controls, users will be able to block other users, preventing any sort of further interaction.**
  * Pros:
    * This encourages safety by allowing users to block online harassment or spam. This also aligns with privacy practices.
    * This feature is important for vulnerable users and users that are under the age of 18.
  * Cons:
    * In the case the user is in a group chat and a blocked person is on there, it can result in application issues.
    * If the user has too many blocked individuals, it can lead to overflow and hinder the application's functionality.
  * Use Cases:
    * Basic Flow:
      * User receives a harmful message from another user
      * User taps on user's profile
      * User selects "Block" option
      * App hides previous conversation
      * User can no longer see other user, other user can no longer see main user
    * Alternate Flow:
      * Main user receives harmful message from User 2
      * Main user attempts to block User 2, accidentally blocks User 3
      * Main user can no longer see conversation with User 3
      * Main user realizes their mistake and navigates to "Blocked Users" page
      * Main user unblocks User 3
      * Main user & User 3's conversation appears again
      * Main user actually blocks User 2
      * Main user can no longer see conversation with User 2
    * Exception Flow:
      * User 2 blocks Main User
      * Main User attempts to block User 2
      * Option for blocking User 2 is not displayed, as they are already blocked from Main User

* **Users will also be able to limit when and where their location is shared, preventing other users from seeing their location at any time.**
  * Pros:
    * Users can have increased privacy if they so desire, aligning with the app's emphasis on privacy controls.
    * Users can stay safe as bad actors will be prevented from fully seeing every other user's location. If a user feels unsafe or uncomfortable, this feature allows them more control over what they can share and what others can see in relation to them.
    * This feature allows for increased customizability such that a user can tailor their experience on the app more easily.
  * Cons:
    * If this feature becomes very popular, it may be difficult for users to find others as many people will have their location turned off. This has the potential to stagnate the app's growth through making it difficult for users to find each other very easily.
    * Because users can customize when and where their location is shared, there is a possibility for confusion, as a user may expect that their location is turned off when it is actually on, or vice versa. This added complexity of location being shared/not shared may cause users to feel uncertainty with when/where their location is being shared to.
  * Use Cases:
    * Basic Flow:
      * Users enter their settings through privacy then location controls
      * There is an option to turn off location entirely or to a specific group (or individual)
      * The app will alert the user that location is hidden by alerting them
    * Alternate Flow:
      * The user turns off location availability but only for a scheduled amount of time
      * For example, the user might set a schedule for location to be off during the night but automatically turns on in the day.
    * Exception Flow:
      * GPS, location or WiFi signals are weak, which does not allow the user to make any changes at the moment
      * The app uses the last status until the user has access to stronger signals.

* **Users will be able to report inappropriate or unsafe behavior, and if a user has been reported too many times recently, software moderators will verify that. If true, there will be an alert shown on their file which the user themselves and other users can all see.**
  * Pros:
    * By reporting inappropriate behavior, user safety can be further secured. In this way people are contributing to a safer community.
    * If a user tries to connect to someone, but sees the alert of too many inappropriate actions, they then may not want to connect anymore, thus preventing potential harm.
  * Cons:
    * Users can group up and maliciously report someone together. In this case, even if someone behaves normally, they may be flagged despite all their actions being safe and good.
    * This will significantly add to the workload of software moderators if people just report whatever they want.
  * Use Cases:
    * Basic Flow:
      * User clicks the report button.
      * User describes the behavior they feel is inappropriate, and then submits.
      * If someone gets reported many times, software moderators receive that information and review the reports.
      * If reports make sense, an alert will show on the user's profile being reported. If not, nothing happens.
    * Alternate Flow:
      * User clicks the report button.
      * During describing, the user feels that the behavior is actually acceptable and changes mind.
      * User cancels reporting and nothing happens.
    * Exception Flow:
      * User clicks the report button with no internet connection.
      * User describes the behavior they feel is inappropriate, and then submits.
      * Since there's no internet, submission fails and user receives an error message.
      * Report cancels.

* **Users can create and join scheduled community events based on shared interests.**
  * Pros:
    * Creates stronger community engagement by supporting group-based interaction rather than only individual matching.
    * Helps users discover active communities/events in their area.
    * Makes it easier for shy users to meet others in lower-pressure group settings.
  * Cons:
    * Requires moderation to prevent fake, inappropriate, or unsafe events.
    * Could increase backend complexity due to RSVP systems, event management, and notifications.
    * Low attendance or abandoned events may reduce trust in the feature.
  * Use Cases:
    * Basic Flow:
      * User clicks the "Create Event" button.
      * User enters event details (title, description, location, time, associated interest tags).
      * User submits the event.
      * App publishes the event to nearby relevant users.
      * Other users view the event and RSVP.
    * Alternate Flow:
      * User creates a private/invite-only event.
      * App restricts visibility to selected friends/groups/interests only.
      * Only invited/eligible users may RSVP.
    * Exception Flow:
      * User submits an event missing required information (e.g., no time/location).
      * App rejects submission.
      * App prompts user to complete missing fields.
---
# Non-Functional Requirements

## Performance
* App must load user list within 2 seconds
* Map rendering must update in real-time (under 1 second delay)
* Search filters must return results within 3 seconds
* Location updates must sync within 5 seconds

## Security
* All data transmitted over HTTPS (encrypted in transit)
* Passwords must be hashed (never stored in plain text)
* Blocked users must be completely hidden from each other
* User location data must be encrypted at rest
* Users under 18 have restricted messaging (safety feature)

## Usability
* App must work on screens 4.5 inches to 6.5 inches
* All critical features accessible within 3 taps
* First-time users understand core features in under 2 minutes
* Text readable without zooming (minimum 12pt font)

## Reliability
* App uptime of 99.5% (max 3.6 hours downtime per month)
* No data loss when network disconnects
* Auto-reconnection when connectivity returns
* Database backups daily

## Scalability
* Must support 10,000+ concurrent users
* Must handle 100,000+ total users
* Location database indexed for fast proximity queries
  
---

## UI/UX Mockups

**Rough Profile Sketch:**

![Profile Sketch](https://github.com/user-attachments/assets/89a04cac-2de5-4eb3-b3bf-7f5181a2f9e9)

**Rough Profile Sketch:**
<img width="406" height="599" alt="image" src="https://github.com/user-attachments/assets/89a04cac-2de5-4eb3-b3bf-7f5181a2f9e9" />
