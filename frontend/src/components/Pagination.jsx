import React from 'react';

const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;

  return (
    <div className="flex justify-between items-center mt-4 text-sm text-gray-600">
      <div>
        Page {page} of {pages}
      </div>
      <div className="inline-flex rounded-md shadow-sm">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="px-3 py-1 border border-gray-300 bg-white text-gray-700 rounded-l-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          Previous
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className="px-3 py-1 border border-gray-300 bg-white text-gray-700 rounded-r-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;

