import React from 'react';
import type { IssueCategory, IssueStatus } from '../../types/issue';

interface IssueFilterBarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: IssueCategory | 'all';
  setSelectedCategory: (cat: IssueCategory | 'all') => void;
  selectedStatus: IssueStatus | 'all';
  setSelectedStatus: (status: IssueStatus | 'all') => void;
  selectedBuilding: string | 'all';
  setSelectedBuilding: (bldg: string | 'all') => void;
  buildingsList: string[];
  totalResultsCount: number;
}

const CATEGORIES: IssueCategory[] = [
  'Facilities & Maintenance',
  'Electrical & Power',
  'Plumbing & Water',
  'HVAC & Temperature',
  'IT & AV Equipment',
  'Safety & Accessibility',
];

export const IssueFilterBar: React.FC<IssueFilterBarProps> = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedStatus,
  setSelectedStatus,
  selectedBuilding,
  setSelectedBuilding,
  buildingsList,
  totalResultsCount,
}) => {
  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'all' ||
    selectedStatus !== 'all' ||
    selectedBuilding !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedStatus('all');
    setSelectedBuilding('all');
  };

  return (
    <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] p-4 sm:p-5 space-y-3.5 shadow-2xs">
      {/* Top search & quick clear */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <input
            type="search"
            aria-label="Search incident reports"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 text-sm text-[#3B1F14] bg-white border border-[#E0BCA9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27]"
          />
          <svg
            className="w-4 h-4 text-[#7D4D38] absolute left-3 top-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs text-[#7D4D38] hover:text-[#3B1F14] font-medium px-3 py-2 rounded-lg hover:bg-[#FAEAE0] transition-colors shrink-0"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Dropdown filters row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as IssueStatus | 'all')}
            className="w-full h-10 px-3 text-xs bg-white border border-[#E0BCA9] rounded-lg text-[#3B1F14] font-medium focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27]"
          >
            <option value="all">All statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under review</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as IssueCategory | 'all')}
            className="w-full h-10 px-3 text-xs bg-white border border-[#E0BCA9] rounded-lg text-[#3B1F14] font-medium focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27]"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-building" className="sr-only">
            Filter by campus building
          </label>
          <select
            id="filter-building"
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="w-full h-10 px-3 text-xs bg-white border border-[#E0BCA9] rounded-lg text-[#3B1F14] font-medium focus:outline-none focus:ring-2 focus:ring-[#E84A27]/20 focus:border-[#E84A27]"
          >
            <option value="all">All buildings</option>
            {buildingsList.map((bldg) => (
              <option key={bldg} value={bldg}>
                {bldg}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-[11px] text-[#7D4D38] pt-1 border-t border-[#F5E6DC] flex items-center justify-between">
        <span>
          Matching records: <span className="font-semibold text-[#3B1F14]">{totalResultsCount}</span>
        </span>
        {hasActiveFilters && (
          <span className="text-[#E84A27] font-medium">Custom filter applied</span>
        )}
      </div>
    </div>
  );
};
