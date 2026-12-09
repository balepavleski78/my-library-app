function compareText(first, second) {
  return String(first || "").localeCompare(String(second || ""), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function compareOptional(first, second, getValue, compare, direction = 1) {
  const firstValue = getValue(first);
  const secondValue = getValue(second);

  if (firstValue == null && secondValue == null) {
    return 0;
  }
  if (firstValue == null) {
    return 1;
  }
  if (secondValue == null) {
    return -1;
  }

  return compare(firstValue, secondValue) * direction;
}

function getCreatedAtTimestamp(book) {
  if (!book.$createdAt) {
    return null;
  }

  const timestamp = Date.parse(book.$createdAt);
  return Number.isNaN(timestamp) ? null : timestamp;
}

function sortBooks(books, sortValue) {
  const sortedBooks = [...books];

  sortedBooks.sort((first, second) => {
    let order = 0;

    switch (sortValue) {
      case "title_asc":
        order = compareText(first.title, second.title);
        break;
      case "title_desc":
        order = compareText(second.title, first.title);
        break;
      case "author_asc":
        order = compareText(first.authorName, second.authorName);
        break;
      case "author_desc":
        order = compareText(second.authorName, first.authorName);
        break;
      case "pages_asc":
        order = compareOptional(
          first,
          second,
          (book) => book.pages,
          (firstValue, secondValue) => firstValue - secondValue,
        );
        break;
      case "pages_desc":
        order = compareOptional(
          first,
          second,
          (book) => book.pages,
          (firstValue, secondValue) => firstValue - secondValue,
          -1,
        );
        break;
      case "rating_desc":
        order = compareOptional(
          first,
          second,
          (book) => book.rating,
          (firstValue, secondValue) => firstValue - secondValue,
          -1,
        );
        break;
      case "rating_asc":
        order = compareOptional(
          first,
          second,
          (book) => book.rating,
          (firstValue, secondValue) => firstValue - secondValue,
        );
        break;
      case "oldest":
        order = compareOptional(
          first,
          second,
          getCreatedAtTimestamp,
          (firstValue, secondValue) => firstValue - secondValue,
        );
        break;
      case "newest":
      default:
        order = compareOptional(
          first,
          second,
          getCreatedAtTimestamp,
          (firstValue, secondValue) => firstValue - secondValue,
          -1,
        );
        break;
    }

    return order || compareText(first.title, second.title);
  });

  return sortedBooks;
}

export function getVisibleBooks(
  books,
  { searchText = "", selectedFilter = "all", sortValue = "newest" } = {},
) {
  const normalizedSearch = searchText.trim().toLowerCase();
  const matchingBooks = books.filter((book) => {
    let matchesFilter = true;

    if (selectedFilter === "owned") {
      matchesFilter = Boolean(book.owned);
    } else if (selectedFilter === "not_owned") {
      matchesFilter = !book.owned;
    } else if (selectedFilter !== "all") {
      matchesFilter = book.status === selectedFilter;
    }

    if (!matchesFilter || !normalizedSearch) {
      return matchesFilter;
    }

    return [
      book.title,
      book.authorName,
      book.genreName,
      book.languageName,
    ].some((value) => value?.toLowerCase().includes(normalizedSearch));
  });

  return sortBooks(matchingBooks, sortValue);
}
