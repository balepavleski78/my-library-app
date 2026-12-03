import "react-native-url-polyfill/auto";
import { Account, Client, TablesDB } from "react-native-appwrite";

export const appwriteConfig = {
  endpoint: process.env.EXPO_PUBLIC_ENDPOINT || "",
  projectId: process.env.EXPO_PUBLIC_PROJECT_ID || "",
  databaseId: process.env.EXPO_PUBLIC_DB_ID || "",
  authorsTableId: process.env.EXPO_PUBLIC_AUTHORS_TABLE_ID || "",
  genresTableId: process.env.EXPO_PUBLIC_GENRES_TABLE_ID || "",
  languagesTableId: process.env.EXPO_PUBLIC_LANGUAGES_TABLE_ID || "",
  booksTableId: process.env.EXPO_PUBLIC_BOOKS_TABLE_ID || "",
};

export const client = new Client();

if (appwriteConfig.endpoint) {
  client.setEndpoint(appwriteConfig.endpoint);
}

if (appwriteConfig.projectId) {
  client.setProject(appwriteConfig.projectId);
}

client.setPlatform("com.blagoja.myapp");

export const account = new Account(client);
export const tablesDB = new TablesDB(client);
