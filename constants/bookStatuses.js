export const BOOK_STATUSES = [
  { value: "want_to_read", label: "Want to read" },
  { value: "reading", label: "Reading" },
  { value: "read", label: "Read" },
];

export function getBookStatusLabel(status) {
  const option = BOOK_STATUSES.find((item) => item.value === status);
  return option ? option.label : status;
}
