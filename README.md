# My Library

My Library is an Expo mobile app for tracking books, reading status, ownership,
and reviews. It uses Expo Router for navigation and Appwrite TablesDB for
authentication and data storage.

## Requirements

- Node.js and npm
- Expo Go on a device, or an Android/iOS simulator
- An Appwrite project with Email/Password authentication enabled

## Install and configure

1. Install the project dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` in the project root and fill in the values:

   ```env
   EXPO_PUBLIC_ENDPOINT=https://<your-region>.cloud.appwrite.io/v1
   EXPO_PUBLIC_PROJECT_ID=<your-project-id>
   EXPO_PUBLIC_DB_ID=<your-database-id>
   EXPO_PUBLIC_AUTHORS_TABLE_ID=authors
   EXPO_PUBLIC_GENRES_TABLE_ID=genres
   EXPO_PUBLIC_LANGUAGES_TABLE_ID=languages
   EXPO_PUBLIC_BOOKS_TABLE_ID=books
   ```

   Use the endpoint, project ID, database ID, and table IDs shown in your
   Appwrite Console. The Android package and iOS bundle identifier are both
   `com.blagoja.myapp`; register the matching platform in Appwrite if required
   by your project configuration.

3. In the Appwrite Console, create a database and four tables. Add the
   following columns (the table IDs can be different if you update `.env`):

   | Table | Column | Type | Required |
   | --- | --- | --- | --- |
   | authors | name | String | Yes |
   | authors | userId | String | Yes |
   | genres | name | String | Yes |
   | genres | userId | String | Yes |
   | languages | name | String | Yes |
   | languages | userId | String | Yes |
   | books | title | String | Yes |
   | books | authorId | String | Yes |
   | books | genreId | String | Yes |
   | books | languageId | String | Yes |
   | books | status | String | Yes |
   | books | owned | Boolean | Yes |
   | books | pages | Integer | No |
   | books | rating | Integer | No |
   | books | review | String (maximum 500 characters) | No |
   | books | userId | String | Yes |

   Use `want_to_read`, `reading`, or `read` for `status`; `pages` must be a
   positive integer when provided, and `rating` must be from 1 to 5.
   Keep the book references as string IDs; the app joins names on the device.
   Enable row-level security on each table. Add indexes for `userId` on every
   table, and compound indexes for `userId` with each of `authorId`, `genreId`,
   and `languageId` on `books` to support the reference-in-use checks.

   In each table's **Settings → Permissions**, grant the **Users** role
   **Create** permission so signed-in users can add rows. Keep row-level
   security enabled and do not grant table-level Read, Update, or Delete to
   Users: those permissions apply across the table. The app assigns each new
   row read, update, and delete permissions for its owner.

4. Start Expo:

   ```sh
   npx expo start
   ```

   Scan the QR code with Expo Go, or select a simulator from the Expo
   development server.

## Try the app

1. Register an account or sign in.
2. In **Manage**, add at least one author, genre, and language.
3. Add a book, then try the status and ownership filters in **Library**.
4. Set a book to **Read** to add a rating and review.

## Useful commands

```sh
npx expo lint
npx tsc --noEmit
npx expo export --platform android
```

The app reads all Appwrite configuration from the `EXPO_PUBLIC_` variables in
`.env`. These values are included in the client bundle, so never put Appwrite
API keys or other server secrets in this file. Keep `.env` local and use
`.env.example` as the shareable template.
