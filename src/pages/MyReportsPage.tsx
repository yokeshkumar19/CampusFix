import React, { useMemo } from 'react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';
import { IncidentTable } from '../components/issues/IncidentTable';
import { IssueFilterBar } from '../components/issues/IssueFilterBar';
import { Button } from '../components/common/Button';

interface MyReportsPageProps {
  onNavigate: (page: 'landing' | 'report' | 'my_reports' | 'detail' | 'admin') => void;
  onSelectIssue: (id: string) => void;
}

export const MyReportsPage: React.FC<MyReportsPageProps> = ({ onNavigate, onSelectIssue }) => {
  const {
    myReports,
    issues,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    selectedBuilding,
    setSelectedBuilding,
  } = useIssues();

  const { isAdmin, user } = useAuth();

  // Role-based data source:
  // - Students view exclusively their own filed reports
  // - Administrators view all work orders across campus
  const baseList = isAdmin ? issues : myReports;

  // Extract unique campus buildings
  const buildingsList = useMemo(() => {
    const set = new Set<string>();
    baseList.forEach((i) => set.add(i.building));
    return Array.from(set).sort();
  }, [baseList]);

  // Filter issues
  const filteredIssues = useMemo(() => {
    return baseList.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.building.toLowerCase().includes(q) ||
          item.specificLocation.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      if (selectedStatus !== 'all' && item.status !== selectedStatus) {
        return false;
      }

      if (selectedBuilding !== 'all' && item.building !== selectedBuilding) {
        return false;
      }

      return true;
    });
  }, [baseList, searchQuery, selectedCategory, selectedStatus, selectedBuilding]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBD0C2] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7D4D38] font-mono mb-1">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="hover:text-[#3B1F14] transition-colors"
            >
              Operations hub
            </button>
            <span>/</span>
            <span className="text-[#3B1F14] font-medium">
              {isAdmin ? 'All work orders' : 'My filed reports'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B1F14] tracking-tight">
            {isAdmin ? 'Campus Work Order Registry' : 'My Incident Reports'}
          </h1>
          <p className="text-sm text-[#633B2B] mt-1 leading-relaxed">
            {isAdmin
              ? 'Complete institutional work orders and technician dispatch log.'
              : `Work orders submitted by ${user?.name} (${user?.email}). Track review, engineer dispatch, and test sign-offs.`}
          </p>
        </div>

        <div className="w-full sm:w-auto shrink-0">
          {!isAdmin ? (
            <Button
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => onNavigate('report')}
              leftIcon={<span aria-hidden="true">+</span>}
            >
              New incident report
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="md"
              className="w-full sm:w-auto"
              onClick={() => onNavigate('admin')}
            >
              Open triage queue ({issues.filter(i => i.status === 'submitted' || i.status === 'under_review').length}) →
            </Button>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <IssueFilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        selectedBuilding={selectedBuilding}
        setSelectedBuilding={setSelectedBuilding}
        buildingsList={buildingsList}
        totalResultsCount={filteredIssues.length}
      />

      {/* Table Results */}
      <section aria-label="Incident Table Container">
        <IncidentTable
          issues={filteredIssues}
          onSelectIssue={onSelectIssue}
          isAdmin={isAdmin}
        />
      </section>
    </div>
  );
};
