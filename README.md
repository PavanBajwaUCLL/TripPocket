<a id="readme-top"></a>

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]

<br />
<div align="center">
  <a href="https://github.com/PavanBajwaUCLL/TripPocket">
    <img src="public/logo192.png" alt="TripPocket logo" width="80" height="80">
  </a>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li><a href="#public-link-and-login">Public Link and Login</a></li>
    <li><a href="#the-idea">The Idea</a></li>
    <li>
      <a href="#database">Database</a>
      <ul>
        <li><a href="#files">Files</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#build-for-an-iphone">Build for an iPhone</a></li>
        <li><a href="#agents">Agents</a></li>
      </ul>
    </li>
    <li><a href="#testing">Testing</a></li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

## About The Project

TripPocket is a mobile app that allows you to store all the digital information for a single trip in one central place. When traveling, you often have to search through apps
and emails to find items such as a boarding pass, hotel reservation or train tickets. TripPocket brings all this information together in one well-organized app.

TripPocket is made for Android and iOS with Expo. The final version is delivered as an Android app, and the iOS build is used for testing. The same codebase also works in a browser, as a Progressive Web App (PWA) that can be installed on a phone.

The app currently has:

* **Splash screen**
* **Onboarding** (3 steps, displayed only on first use).
  * To view the onboarding again in a browser, remove the `trippocket.onboarding-completed` key from your browser's local storage and reload the app.
* **Sign up, sign in and forgot password**, connected to Supabase Auth. An email code is used to reset a password.
* **Home screen**, displaying your active, upcoming and past trips.
* **New trip**, to create a trip with a destination and dates.
* **Trip overview**, with all sections of a trip. You can edit or delete the trip.
* **Flights** of a trip, to add, edit and delete flights. A flight can have one or more stops.
* **Boarding pass** for each traveler on each flight, uploaded as a PDF or image to private Supabase storage.
* **Hotels** of a trip, with the check-in and check-out, a booking confirmation, and buttons to call or to get the route.
* **Transport and tickets** of a trip, with one or more files for each ticket, such as a QR code or barcode.
* **Camera**, to take a picture of a ticket. You can also choose a photo or file.
* **Checklist** of a trip, to tick off what is packed or arranged. Swipe an item to delete it.
* **Notes** of a trip.
* **Documents** of a trip: the files of all flights, hotels and tickets in one list, and other documents that you add.
* **Timeline** of a trip, with the bookings of each day and your own plans in between.
* **Offline**: trips, flights, hotels, tickets and their files, checklists, notes, documents and the timeline are saved on the device, so you can view them without internet. In a browser this does not include the files.
* **Profile**, to change your name and password, find help, sign out and delete your account.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![React Native][ReactNative-shield]][ReactNative-url]
* [![Expo][Expo-shield]][Expo-url]
* [![TypeScript][TypeScript-shield]][TypeScript-url]
* [![Supabase][Supabase-shield]][Supabase-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Public Link and Login

**Public link:** [https://trip-pocket-blue.vercel.app](https://trip-pocket-blue.vercel.app)

**Login:** create an account on the Sign up screen after onboarding.

**Install on iPhone:** open the link in Safari, tap Share, then Add to Home Screen.

**Install on Android:** open the link in Chrome, open the menu, then tap Add to Home screen.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## The Idea

The target audience, roadmap and competitors are described in [IDEA.md](IDEA.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Database

* The test database is hosted on Supabase. Supabase Auth manages the accounts.
* Run the SQL files in `supabase/migrations` in the SQL Editor of Supabase. They turn on Row Level Security, so users only see their own data.
* On iOS and Android the session is stored encrypted with `expo-secure-store`.
* Vercel has the keys stored as environment variables.

| Table | Purpose |
| --- | --- |
| `users` | Name and email of each user |
| `trips` | Trips of a user, with destination, dates and status |
| `flights` | Flights of a trip, with the details of the first departure |
| `flight_stops` | Stops of a flight, with the details of the next departure |
| `boarding_passes` | Seat and file of each traveler on each flight |
| `hotels` | Hotels of a trip, with the booking confirmation |
| `tickets` | Transport, museums, events and other reservations of a trip |
| `ticket_files` | Files of a ticket, such as a QR code or barcode for each traveler |
| `checklist_items` | Items on the checklist of a trip, and which ones are done |
| `notes` | Notes of a trip |
| `documents` | Documents that belong to no flight, hotel or ticket, such as a travel insurance |
| `plans` | Own plans on the timeline, such as a dinner with friends |

### Files

Boarding passes, booking confirmations, tickets and documents are stored in the private Supabase bucket `documents`. Every user has their own folder, which nobody else can open.

* A file can be **10 MB** at most. Most tickets and reservations are much smaller. The limit saves storage, and keeps uploading fast on slow internet.
* PDF, JPG, PNG, WebP and HEIC are allowed.
* The app checks the size and type before uploading, and the bucket checks them again.
* The free plan of Supabase has 1 GB of storage for all users together.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Getting Started

### Prerequisites

* Node.js and npm
* A Supabase project

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/PavanBajwaUCLL/TripPocket.git
   cd TripPocket
   ```
2. Install the packages
   ```sh
   npm install
   ```
3. Create a `.env` file in the project root
   ```sh
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   ```
4. Run the SQL files in `supabase/migrations` in the SQL Editor of Supabase, in the order of their names
5. Start the app, and press `i` for the iOS simulator, `a` for an Android emulator or `w` for the browser
   ```sh
   npx expo start
   ```
6. Build the PWA. The output goes to `dist/`
   ```sh
   npx expo export -p web
   ```

The project uses Expo SDK 52. The simulator and emulator get the right version of Expo Go by themselves. Expo Go from the App Store does not open this version on a physical iPhone, so that needs a native build.

### Build for an iPhone

This is only for testing, because the final version is the Android app.

You need a Mac with Xcode 26 and CocoaPods (`brew install cocoapods`). An app of Expo SDK 52 that is built with Xcode 27 does not start.

1. Make the iOS project
   ```sh
   npx expo prebuild -p ios
   ```
2. Open `ios/TripPocket.xcworkspace` in Xcode and choose your team under Signing & Capabilities. A free Apple account is enough, the app then works for 7 days
3. Connect the iPhone, turn on Developer Mode, and build and install the app
   ```sh
   npx expo run:ios --device --configuration Release
   ```

### Agents

Three AI agents help to build this app: `features` describes a feature, `develop` builds it and `test` checks it. They are in [.github/agents](.github/agents), and what they write is in [.adf](.adf/README.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Testing

| What | How | Where |
| --- | --- | --- |
| Unit tests | `npm test` (Vitest) | `src/**/*.test.ts` |
| End-to-end tests | `npm run cypress:run` (Cypress, in a browser) | `cypress/e2e` |
| On a phone | The steps of the [test plan](testing/test-plan.md) | `testing` |

* **End-to-end tests:** start the app first with `npx expo start --web`, and run Cypress in a second terminal. Cypress answers every Supabase request itself, so the tests never touch real data.
* **Test plan:** [testing/test-plan.md](testing/test-plan.md) goes through the whole app with one trip, step by step.
* **Test files:** [testing/files](testing/files) has the boarding passes, reservations, tickets and documents that the plan uses, as PDFs and images with QR codes and barcodes. They are samples, not real tickets.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Usage

1. Open the app, or the [public link](https://trip-pocket-blue.vercel.app) in a browser.
2. Go through the 3 onboarding steps. They are only shown the first time.
3. Sign up or sign in.
4. Tap + to create a trip and view your trips on Home.
5. Tap a trip to see its overview, and the pencil to edit or delete it.
6. Add your flights, hotels and tickets. Their files appear in Documents, and everything is on the Timeline by itself.
7. Use the bottom navigation to switch between Trips and Profile.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Contact

Pavanpreet Singh Bajwa - r1051056@ucll.be

Project Link: [https://github.com/PavanBajwaUCLL/TripPocket](https://github.com/PavanBajwaUCLL/TripPocket)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Acknowledgments

* Mobile Applications course at UCLL, by Niels Jacobs, for the starter codebase
* [Expo Documentation](https://docs.expo.dev)
* [Best-README-Template](https://github.com/othneildrew/Best-README-Template)
* [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

[contributors-shield]: https://img.shields.io/github/contributors/PavanBajwaUCLL/TripPocket.svg?style=for-the-badge
[contributors-url]: https://github.com/PavanBajwaUCLL/TripPocket/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/PavanBajwaUCLL/TripPocket.svg?style=for-the-badge
[forks-url]: https://github.com/PavanBajwaUCLL/TripPocket/network/members
[stars-shield]: https://img.shields.io/github/stars/PavanBajwaUCLL/TripPocket.svg?style=for-the-badge
[stars-url]: https://github.com/PavanBajwaUCLL/TripPocket/stargazers
[issues-shield]: https://img.shields.io/github/issues/PavanBajwaUCLL/TripPocket.svg?style=for-the-badge
[issues-url]: https://github.com/PavanBajwaUCLL/TripPocket/issues
[ReactNative-shield]: https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[ReactNative-url]: https://reactnative.dev/
[Expo-shield]: https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white
[Expo-url]: https://expo.dev/
[TypeScript-shield]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Supabase-shield]: https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white
[Supabase-url]: https://supabase.com/

