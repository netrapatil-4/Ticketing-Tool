import React from 'react';

const SummaryCard = ({ label, value }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col gap-2">
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="text-2xl font-semibold text-gray-900">{value}</div>
    </div>
  );
};

export default SummaryCard;

