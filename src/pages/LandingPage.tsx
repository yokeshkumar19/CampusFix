import React, { useState, useMemo } from 'react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';
import { useFlagsmith } from '../context/FlagsmithContext';
import { DEPARTMENTS, normalizeDepartment, type IssueCategory, type IssueStatus } from '../types/issue';
import { IncidentTable } from '../components/issues/IncidentTable';
import { SlideTextButton } from '../components/kokonutui/SlideTextButton';
import { MetricCard } from '../components/kokonutui/MetricCard';
import { StatusBadge } from '../components/common/StatusBadge';

interface LandingPageProps {
  onNavigate: (page: 'landing' | 'report' | 'my_reports' | 'detail' | 'admin') => void;
  onSelectIssue: (id: string) => void;
}

const CATEGORIES: IssueCategory[] = [
  'Facilities & Maintenance',
  'Electrical & Power',
  'Plumbing & Water',
  'HVAC & Temperature',
  'IT & AV Equipment',
  'Safety & Accessibility',
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onSelectIssue }) => {
  const { issues, myReports } = useIssues();
  const { isAdmin, user } = useAuth();
  const { isDepartmentFilterEnabled } = useFlagsmith();

  // Search, category, status, and department filter inside dashboard
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<IssueCategory | 'all'>('all');
  const [activeStatus, setActiveStatus] = useState<IssueStatus | 'all'>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  // Department scoping: when Flagsmith enables department filtering and user is student
  const studentDepartment = user?.department || 'CSE';
  const isDepartmentScoped = !isAdmin && isDepartmentFilterEnabled;

  // Base issues scoped by department for students when Flagsmith flag is active
  const baseIssues = useMemo(() => {
    return issues.filter((item) => {
      const itemDept = normalizeDepartment(item.department);
      // If user selected a specific department from the dropdown
      if (selectedDepartment !== 'all') {
        return itemDept === normalizeDepartment(selectedDepartment);
      }
      // Otherwise, if Flagsmith department scoping is enabled for students
      if (isDepartmentScoped) {
        return itemDept === normalizeDepartment(studentDepartment);
      }
      return true;
    });
  }, [issues, isDepartmentScoped, studentDepartment, selectedDepartment]);

  // Operational metrics
  const submittedCount = baseIssues.filter((i) => i.status === 'submitted').length;
  const underReviewCount = baseIssues.filter((i) => i.status === 'under_review').length;
  const triageCount = submittedCount + underReviewCount;
  const inProgressCount = baseIssues.filter((i) => i.status === 'in_progress').length;
  const resolvedCount = baseIssues.filter((i) => i.status === 'resolved').length;
  const activeCount = submittedCount + underReviewCount + inProgressCount;

  // Filtered issues
  const filteredIssues = useMemo(() => {
    return baseIssues.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.building.toLowerCase().includes(q) ||
          (item.department && item.department.toLowerCase().includes(q)) ||
          item.specificLocation.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeStatus !== 'all' && item.status !== activeStatus) return false;
      return true;
    });
  }, [baseIssues, searchQuery, activeCategory, activeStatus]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || activeCategory !== 'all' || activeStatus !== 'all' || selectedDepartment !== 'all'
  );

  // Aggregate latest timeline activities across all tickets
  const recentActivities = useMemo(() => {
    const list: {
      id: string;
      issueId: string;
      title: string;
      timestamp: string;
      author: string;
      role: string;
      note: string;
      status: IssueStatus;
    }[] = [];

    issues.forEach((issue) => {
      issue.timeline.forEach((event) => {
        list.push({
          id: event.id,
          issueId: issue.id,
          title: issue.title,
          timestamp: event.timestamp,
          author: event.author,
          role: event.role,
          note: event.note,
          status: event.status,
        });
      });
    });

    return list
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }, [issues]);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="border-b border-[#EBD0C2] pb-5">
        <div className="flex items-center gap-2 text-xs font-medium text-[#7D4D38] mb-1.5">
          <span>Operations directory</span>
          <span>•</span>
          <span>Campus facilities & physical plant</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#3B1F14] tracking-tight">
              Campus issues
            </h1>
            <p className="text-sm text-[#7D4D38] mt-0.5 max-w-xl">
              Browse reported maintenance incidents, check repair status, or submit a new work order.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin ? (
              <SlideTextButton
                text="Admin triage"
                hoverText="Open triage →"
                variant="secondary"
                size="md"
                onClick={() => onNavigate('admin')}
              />
            ) : (
              <SlideTextButton
                text="+ Report an issue"
                hoverText="Report an issue →"
                variant="primary"
                size="md"
                onClick={() => onNavigate('report')}
              />
            )}
            <SlideTextButton
              text={isAdmin ? `Triage queue (${triageCount})` : `My filed reports (${myReports.length})`}
              hoverText={isAdmin ? 'Inspect queue →' : 'View history →'}
              variant="outline"
              size="md"
              onClick={() => onNavigate(isAdmin ? 'admin' : 'my_reports')}
            />
          </div>
        </div>
      </div>

      {/* Flagsmith Department Scoping Banner */}
      {isDepartmentScoped && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FFF5EF] border border-[#EBD0C2] text-xs transition-colors">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E84A27] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E84A27]"></span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-[#3B1F14]">
              <span className="font-semibold text-xs">Department Problem Scoping:</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-white border border-[#E0BCA9] font-semibold text-[#E84A27] shadow-2xs">
                {studentDepartment}
              </span>
              <span className="text-[11px] text-[#7D4D38]">(Locked to your academic department)</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#7D4D38]">
            <span className="font-mono px-2 py-0.5 rounded-md bg-white border border-[#E0BCA9] text-[#3B1F14]">
              Flagsmith: filter_by_department
            </span>
            <span className="font-medium">({baseIssues.length} incident{baseIssues.length === 1 ? '' : 's'} visible)</span>
          </div>
        </div>
      )}

      {/* 2. Operational Metrics Strip (Kokonut UI Animated Metric Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          label="Open incidents"
          value={activeCount}
          subtitle="Active work orders"
          colorTheme="terracotta"
          isActive={activeStatus === 'all'}
          onClick={() => setActiveStatus('all')}
          showTrendChart={false}
        />

        <MetricCard
          label="Pending review"
          value={triageCount}
          subtitle="Awaiting intake triage"
          colorTheme="amber"
          isActive={activeStatus === 'under_review'}
          onClick={() => setActiveStatus('under_review')}
          showTrendChart={false}
        />

        <MetricCard
          label="In progress"
          value={inProgressCount}
          subtitle="Technicians dispatched"
          colorTheme="blue"
          isActive={activeStatus === 'in_progress'}
          onClick={() => setActiveStatus('in_progress')}
          showTrendChart={false}
        />

        <MetricCard
          label="Resolved"
          value={resolvedCount}
          subtitle="Repairs verified complete"
          colorTheme="emerald"
          isActive={activeStatus === 'resolved'}
          onClick={() => setActiveStatus('resolved')}
          showTrendChart={false}
        />
      </div>

      {/* 3. Main Workspace Grid: Table vs Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (8 cols): Incidents Table */}
        <section className="lg:col-span-8 space-y-4" aria-label="Incident work orders">
          {/* Filter Bar */}
          <div className="bg-[#FFFBF7] p-3.5 rounded-xl border border-[#EBD0C2] flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <input
                type="search"
                aria-label="Filter incidents by title, room, or ticket number"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-xs text-[#3B1F14] bg-white border border-[#E0BCA9] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
              />
              <svg
                className="w-4 h-4 text-[#7D4D38] absolute left-2.5 top-2.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Quick Department, Category & Status Selectors */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <label htmlFor="filter-department-select" className="sr-only">Filter by department</label>
                <select
                  id="filter-department-select"
                  aria-label="Filter by department"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full sm:w-auto h-9 text-xs px-2.5 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
                >
                  <option value="all">All departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <label htmlFor="filter-trade-category" className="sr-only">Filter by trade category</label>
                <select
                  id="filter-trade-category"
                  aria-label="Filter by trade category"
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value as IssueCategory | 'all')}
                  className="w-full sm:w-auto h-9 text-xs px-2.5 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
                >
                  <option value="all">All trades</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.split('&')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <label htmlFor="filter-status-select" className="sr-only">Filter by repair status</label>
                <select
                  id="filter-status-select"
                  aria-label="Filter by repair status"
                  value={activeStatus}
                  onChange={(e) => setActiveStatus(e.target.value as IssueStatus | 'all')}
                  className="w-full sm:w-auto h-9 text-xs px-2.5 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
                >
                  <option value="all">All statuses ({issues.length})</option>
                  <option value="submitted">Submitted ({submittedCount})</option>
                  <option value="under_review">Under review ({underReviewCount})</option>
                  <option value="in_progress">In progress ({inProgressCount})</option>
                  <option value="resolved">Resolved ({resolvedCount})</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveStatus('all');
                    setSelectedDepartment('all');
                  }}
                  className="h-9 px-2.5 text-xs text-[#E84A27] hover:text-[#C22810] font-medium rounded-lg hover:bg-[#FFF0EB] border border-transparent transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Incident Table */}
          <IncidentTable
            issues={filteredIssues}
            onSelectIssue={onSelectIssue}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={() => {
              setSearchQuery('');
              setActiveCategory('all');
              setActiveStatus('all');
            }}
            onReportIssue={isAdmin ? undefined : () => onNavigate('report')}
          />

          <div className="flex items-center justify-between text-xs text-[#7D4D38] px-1 font-medium">
            <span>
              Showing <span className="font-semibold text-[#3B1F14] font-mono">{filteredIssues.length}</span> of {issues.length} incidents
            </span>
            <button
              type="button"
              onClick={() => onNavigate('my_reports')}
              className="text-[#E84A27] hover:text-[#D43C1B] font-medium inline-flex items-center gap-1"
            >
              Open complete registry →
            </button>
          </div>
        </section>

        {/* Right Column (4 cols): Quick Launch & Activity */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Quick Issue Filing Launchpad (Students only) */}
          {!isAdmin ? (
            <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[#3B1F14] text-xs tracking-tight">
                  Report an issue
                </h2>
                <span className="text-[11px] text-[#7D4D38]">Direct dispatch</span>
              </div>
              <p className="text-xs text-[#7D4D38] leading-relaxed">
                Select a facility trade category to start a work order request.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {CATEGORIES.slice(0, 4).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onNavigate('report')}
                    className="p-2.5 text-left bg-white hover:bg-[#FFF4EC] border border-[#E0BCA9] rounded-lg transition-colors text-xs group cursor-pointer"
                  >
                    <span className="font-medium text-[#3B1F14] group-hover:text-[#E84A27] block truncate text-xs transition-colors">
                      {cat.split('&')[0].trim()}
                    </span>
                    <span className="text-[11px] text-[#7D4D38] group-hover:text-[#E84A27] block mt-0.5 transition-colors">
                      Report an issue →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[#3B1F14] text-xs tracking-tight">
                  Admin operations console
                </h2>
                <span className="text-[11px] text-[#E84A27] font-semibold">Triage & Dispatch</span>
              </div>
              <p className="text-xs text-[#7D4D38] leading-relaxed">
                Review incoming campus tickets, assign field technicians, and update resolution stages.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="w-full py-2.5 px-3 bg-[#3B1F14] hover:bg-[#23120B] text-white font-semibold rounded-lg text-xs transition-colors text-center cursor-pointer shadow-2xs"
                >
                  Open triage dashboard ({triageCount} pending) →
                </button>
              </div>
            </div>
          )}

          {/* Live Facilities Dispatch Activity Stream */}
          <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] space-y-3">
            <div className="flex items-center justify-between border-b border-[#F5E6DC] pb-2">
              <h2 className="font-semibold text-[#3B1F14] text-xs tracking-tight">
                Recent activity
              </h2>
              <span className="text-[11px] text-[#7D4D38] font-mono">Live feed</span>
            </div>

            {recentActivities.length === 0 ? (
              <p className="text-xs text-[#7D4D38] py-4 text-center italic">
                No recent timeline activity recorded.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentActivities.map((act) => {
                  const dateObj = new Date(act.timestamp);
                  const formattedDate = dateObj.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  });
                  const formattedTime = dateObj.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={act.id}
                      onClick={() => onSelectIssue(act.issueId)}
                      className="group cursor-pointer p-2.5 rounded-lg border border-[#F0DDD2] bg-white hover:border-[#E0BCA9] hover:bg-[#FFF8F4] transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono text-xs font-semibold text-[#3B1F14] group-hover:text-[#E84A27] transition-colors">
                            {act.issueId}
                          </span>
                          <span className="text-[#A0705B]">•</span>
                          <span className="text-xs text-[#7D4D38] truncate font-medium">
                            {act.title}
                          </span>
                        </div>
                        <StatusBadge status={act.status} size="sm" />
                      </div>

                      <p className="text-[#633B2B] text-xs leading-relaxed line-clamp-2">
                        {act.note}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-[#7D4D38] pt-1 border-t border-[#F5E6DC]/60 font-mono">
                        <span className="font-medium text-[#3B1F14] truncate max-w-[140px]">
                          {act.author} ({act.role})
                        </span>
                        <span>
                          {formattedDate}, {formattedTime}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Institutional Emergency Hotlines */}
          <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EBD0C2] space-y-2.5 text-xs">
            <span className="text-xs font-semibold text-[#3B1F14] block">
              Emergency contacts
            </span>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-[#F5E6DC] pb-1.5">
                <span className="text-[#7D4D38]">Facilities dispatch:</span>
                <span className="font-mono text-[#3B1F14] font-medium">ext. 4400</span>
              </div>
              <div className="flex justify-between border-b border-[#F5E6DC] pb-1.5">
                <span className="text-[#7D4D38]">Electrical hazard desk:</span>
                <span className="font-mono text-[#3B1F14] font-medium">ext. 4412</span>
              </div>
              <div className="flex justify-between pt-0.5">
                <span className="text-[#E84A27] font-medium">Urgent hazard line:</span>
                <span className="font-mono font-semibold text-[#E84A27]">ext. 9110</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
