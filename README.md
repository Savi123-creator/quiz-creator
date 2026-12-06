# Quiz Creator

A JavaScript Next.js App Router application that creates multiple-choice quiz
questions and stores them in Firebase Realtime Database.

## 1. Install dependencies

From the project directory, run:

```bash
npm install
```

## 2. Create and configure a Firebase project

1. In the [Firebase Console](https://console.firebase.google.com/), create or
   select a project.
2. Register a Web app in Project settings and copy its Firebase configuration.
3. In **Build → Realtime Database**, create a database and copy its database
   URL.
4. Put the corresponding values in `.env.local`. The variable names are listed
   in `.env.example`. Keep the values supplied by Firebase unchanged, and do
   not commit `.env.local`.
5. Restart the Next.js dev server after changing environment variables.

The database URL is required: Firebase uses it to address your Realtime Database.

## 3. Set database access rules

Realtime Database rules control access independently of the web app. Configure
rules that permit the intended users to read and write `questions`. For a
production app, require an authenticated user and validate the question shape;
do not make the database publicly writable. If you choose to use public access
for a private local experiment, understand that anyone who can reach the app
could also read or modify that data, and replace those rules before deployment.

## 4. Run and build

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Add a question and choose
its correct answer. The app writes each question under the Realtime Database
`questions` node and reads saved questions when the page loads.

For a production build, run `npm run build`, then `npm start`.
