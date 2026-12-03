import { useLocalSearchParams } from "expo-router";
import BookForm from "../../../components/BookForm";

export default function EditBookScreen() {
  const { id } = useLocalSearchParams();
  const bookId = Array.isArray(id) ? id[0] : id;

  return <BookForm bookId={bookId} />;
}
