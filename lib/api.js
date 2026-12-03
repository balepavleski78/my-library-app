import {
  AppwriteException,
  ID,
  Permission,
  Query,
  Role,
} from "react-native-appwrite";
import { account, appwriteConfig, tablesDB } from "./appwrite";

const referenceTypes = {
  authors: {
    tableId: appwriteConfig.authorsTableId,
    tableVariable: "EXPO_PUBLIC_AUTHORS_TABLE_ID",
    label: "author",
    bookField: "authorId",
  },
  genres: {
    tableId: appwriteConfig.genresTableId,
    tableVariable: "EXPO_PUBLIC_GENRES_TABLE_ID",
    label: "genre",
    bookField: "genreId",
  },
  languages: {
    tableId: appwriteConfig.languagesTableId,
    tableVariable: "EXPO_PUBLIC_LANGUAGES_TABLE_ID",
    label: "language",
    bookField: "languageId",
  },
};

const bookStatuses = ["want_to_read", "reading", "read"];

function requireAppwriteConfig() {
  if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
    throw new Error(
      "Set EXPO_PUBLIC_ENDPOINT and EXPO_PUBLIC_PROJECT_ID in your .env file.",
    );
  }
}

function requireDatabaseId() {
  if (!appwriteConfig.databaseId) {
    throw new Error("Set EXPO_PUBLIC_DB_ID in your .env file.");
  }

  return appwriteConfig.databaseId;
}

function requireUserId(userId) {
  if (!userId) {
    throw new Error("A signed-in user is required for this action.");
  }
}

function getReferenceType(type) {
  const referenceType = referenceTypes[type];

  if (!referenceType) {
    throw new Error(`Unknown reference data type: ${type}`);
  }

  if (!referenceType.tableId) {
    throw new Error(`Set ${referenceType.tableVariable} in your .env file.`);
  }

  return referenceType;
}

function cleanName(name) {
  const cleanedName = name.trim();

  if (!cleanedName) {
    throw new Error("Name cannot be empty.");
  }

  return cleanedName;
}

export async function getCurrentUser() {
  requireAppwriteConfig();

  try {
    return await account.get();
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 401) {
      return null;
    }

    throw error;
  }
}

export async function registerAccount({ name, email, password }) {
  requireAppwriteConfig();

  await account.create({
    userId: ID.unique(),
    name: name.trim(),
    email: email.trim(),
    password,
  });
  await account.createEmailPasswordSession({
    email: email.trim(),
    password,
  });

  return account.get();
}

export async function loginAccount({ email, password }) {
  requireAppwriteConfig();

  await account.createEmailPasswordSession({
    email: email.trim(),
    password,
  });

  return account.get();
}

export async function logoutAccount() {
  requireAppwriteConfig();
  return account.deleteSession({ sessionId: "current" });
}

export async function listReferenceItems(type, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const referenceType = getReferenceType(type);
  const databaseId = requireDatabaseId();
  const rows = [];
  const pageSize = 100;
  let offset = 0;
  let page;

  do {
    page = await tablesDB.listRows({
      databaseId,
      tableId: referenceType.tableId,
      queries: [
        Query.equal("userId", userId),
        Query.limit(pageSize),
        Query.offset(offset),
      ],
    });
    rows.push(...page.rows);
    offset += page.rows.length;
  } while (page.rows.length === pageSize);

  return rows;
}

export async function createReferenceItem(type, name, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const referenceType = getReferenceType(type);
  const databaseId = requireDatabaseId();
  const ownerRole = Role.user(userId);

  return tablesDB.createRow({
    databaseId,
    tableId: referenceType.tableId,
    rowId: ID.unique(),
    data: {
      name: cleanName(name),
      userId,
    },
    permissions: [
      Permission.read(ownerRole),
      Permission.update(ownerRole),
      Permission.delete(ownerRole),
    ],
  });
}

export async function renameReferenceItem(type, rowId, name, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const referenceType = getReferenceType(type);

  return tablesDB.updateRow({
    databaseId: requireDatabaseId(),
    tableId: referenceType.tableId,
    rowId,
    data: {
      name: cleanName(name),
    },
  });
}

export async function deleteReferenceItem(type, rowId, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const referenceType = getReferenceType(type);
  const booksTableId = appwriteConfig.booksTableId;

  if (!booksTableId) {
    throw new Error("Set EXPO_PUBLIC_BOOKS_TABLE_ID in your .env file.");
  }

  const databaseId = requireDatabaseId();
  const relatedBooks = await tablesDB.listRows({
    databaseId,
    tableId: booksTableId,
    queries: [
      Query.equal("userId", userId),
      Query.equal(referenceType.bookField, rowId),
      Query.limit(1),
    ],
  });

  if (relatedBooks.rows.length > 0) {
    throw new Error(
      `This ${referenceType.label} is used by one or more books. Remove it from those books before deleting it.`,
    );
  }

  return tablesDB.deleteRow({
    databaseId,
    tableId: referenceType.tableId,
    rowId,
  });
}

function getBooksTableId() {
  if (!appwriteConfig.booksTableId) {
    throw new Error("Set EXPO_PUBLIC_BOOKS_TABLE_ID in your .env file.");
  }

  return appwriteConfig.booksTableId;
}

function prepareBookData(book, userId) {
  const title = book.title.trim();
  const pages = book.pages === "" || book.pages == null
    ? null
    : Number(book.pages);

  if (!title) {
    throw new Error("Book title is required.");
  }

  if (!book.authorId || !book.genreId || !book.languageId) {
    throw new Error("Choose an author, genre, and language.");
  }

  if (!bookStatuses.includes(book.status)) {
    throw new Error("Choose a valid reading status.");
  }

  if (pages !== null && (!Number.isInteger(pages) || pages <= 0)) {
    throw new Error("Pages must be a positive whole number.");
  }

  return {
    title,
    authorId: book.authorId,
    genreId: book.genreId,
    languageId: book.languageId,
    status: book.status,
    owned: Boolean(book.owned),
    pages,
    userId,
  };
}

export async function listBooks(userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const databaseId = requireDatabaseId();
  const tableId = getBooksTableId();
  const rows = [];
  const pageSize = 100;
  let offset = 0;
  let page;

  do {
    page = await tablesDB.listRows({
      databaseId,
      tableId,
      queries: [
        Query.equal("userId", userId),
        Query.limit(pageSize),
        Query.offset(offset),
      ],
    });
    rows.push(...page.rows);
    offset += page.rows.length;
  } while (page.rows.length === pageSize);

  return rows;
}

export async function getBookById(rowId, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const book = await tablesDB.getRow({
    databaseId: requireDatabaseId(),
    tableId: getBooksTableId(),
    rowId,
  });

  if (book.userId !== userId) {
    throw new Error("Book not found.");
  }

  return book;
}

export async function createBook(book, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const ownerRole = Role.user(userId);

  return tablesDB.createRow({
    databaseId: requireDatabaseId(),
    tableId: getBooksTableId(),
    rowId: ID.unique(),
    data: prepareBookData(book, userId),
    permissions: [
      Permission.read(ownerRole),
      Permission.update(ownerRole),
      Permission.delete(ownerRole),
    ],
  });
}

export async function updateBook(rowId, book, userId) {
  requireAppwriteConfig();
  requireUserId(userId);
  await getBookById(rowId, userId);

  return tablesDB.updateRow({
    databaseId: requireDatabaseId(),
    tableId: getBooksTableId(),
    rowId,
    data: prepareBookData(book, userId),
  });
}

export async function updateBookStatus(rowId, status, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  if (!bookStatuses.includes(status)) {
    throw new Error("Choose a valid reading status.");
  }

  await getBookById(rowId, userId);

  return tablesDB.updateRow({
    databaseId: requireDatabaseId(),
    tableId: getBooksTableId(),
    rowId,
    data: { status },
  });
}

export async function updateBookReview(rowId, reviewData, userId) {
  requireAppwriteConfig();
  requireUserId(userId);

  const book = await getBookById(rowId, userId);

  if (book.status !== "read") {
    throw new Error("You can only review a book with the Read status.");
  }

  const rating = Number(reviewData.rating);
  const review = reviewData.review.trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5 stars.");
  }

  if (review.length > 500) {
    throw new Error("Review must be 500 characters or fewer.");
  }

  return tablesDB.updateRow({
    databaseId: requireDatabaseId(),
    tableId: getBooksTableId(),
    rowId,
    data: { rating, review },
  });
}

export async function deleteBook(rowId, userId) {
  requireAppwriteConfig();
  requireUserId(userId);
  await getBookById(rowId, userId);

  return tablesDB.deleteRow({
    databaseId: requireDatabaseId(),
    tableId: getBooksTableId(),
    rowId,
  });
}
