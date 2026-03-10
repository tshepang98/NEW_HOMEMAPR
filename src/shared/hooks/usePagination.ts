interface UsePaginationProps {
  totalPages:   number;
  currentPage:  number;
  onPageChange: (page: number) => void;
}

export function usePagination({ totalPages, currentPage, onPageChange }: UsePaginationProps) {
  const pages: (number | "...")[] = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3)           pages.push("...");
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  return {
    pages,
    canPrev: currentPage > 1,
    canNext: currentPage < totalPages,
    prev:    () => onPageChange(currentPage - 1),
    next:    () => onPageChange(currentPage + 1),
  };
}