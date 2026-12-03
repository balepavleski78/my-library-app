# My Library 📚

A mobile app for keeping track of your personal book collection. Built with **Expo (React Native)** and **Appwrite** as part of the *Multiplatform Programming* course at [University name].

**Author:** [Your name] · **Index:** [your student index]

## About the app

My Library helps readers organize their books in one place. You can record which books you own, which you are reading, which you have finished and which you plan to read. For the books you have read, you can leave a star rating and a short review.

Each user has their own account and only sees their own library.

## Features

- **Authentication:** register, log in and log out, with the session kept between app launches.
- **Books (full CRUD):** add, view, edit and delete books with title, author, genre, language, number of pages, reading status and an "owned" flag.
- **Reading status:** every book is *Want to read*, *Reading* or *Read*, and can be changed at any time.
- **Authors, genres and languages (full CRUD):** manage your own lists from the Manage tab. An item that is used by a book cannot be deleted.
- **Filtering:** filter the library by All, Reading, Read, Want to read or Owned.
- **Reviews:** rate read books from 1 to 5 stars and write a short review (up to 500 characters).
- **Validation:** all forms are validated with Yup, with error messages shown under each field.
- **Feedback:** loading, empty and error states, confirmation alerts before deleting, and pull-to-refresh on lists.

## Screens

| Screen           | Description                              |
| ---------------- | ---------------------------------------- |
| Login / Register | Create an account or sign in             |
| Library          | List of books with status filters        |
| Manage           | Authors, genres and languages            |
| Add / Edit book  | Form for book details                    |
| Book details     | Full info, change status, review, delete |
| Profile          | Account info and logout                  |

## Tech stack

- [Expo](https://expo.dev/) and React Native (JavaScript)
- Expo Router for file-based navigation
- [Appwrite](https://appwrite.io/) (Auth and TablesDB) via `react-native-appwrite`
- Formik and Yup for forms and validation
- React Context API for authentication state

## Data model

Appwrite database with four tables. Every row stores the `userId` of its owner and is only readable and editable by that user.

| Table         | Columns                                                                            |
| ------------- | ---------------------------------------------------------------------------------- |
| `authors`   | name, userId                                                                       |
| `genres`    | name, userId                                                                       |
| `languages` | name, userId                                                                       |
| `books`     | title, authorId, genreId, languageId, status, owned, pages, rating, review, userId |

## Project structure

```
app/          screens and navigation (Expo Router)
components/   reusable UI components (BookCard, StarRating, ListManager, ...)
context/      AuthContext
lib/          Appwrite client (appwrite.js) and CRUD functions (api.js)
constants/    theme (colors, spacing, labels)
```
