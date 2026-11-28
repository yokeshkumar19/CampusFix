import React, { useState } from 'react';
import { DEPARTMENTS, type IssueFormPayload, type IssueCategory, type IssueUrgency } from '../../types/issue';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { ImageDropzone } from './ImageDropzone';
import { ParticleButton } from '../kokonutui/ParticleButton';

const CATEGORIES: IssueCategory[] = [
  'Facilities & Maintenance',
  'Electrical & Power',
  'Plumbing & Water',
  'HVAC & Temperature',
  'IT & AV Equipment',
  'Safety & Accessibility',
];

const POPULAR_BUILDINGS = [
  'Science & Engineering Complex',
  'Founders Library & Study Commons',
  'Student Union & Dining Pavilion',
  'Hargrove Humanities Hall',
  'Fine Arts & Design Pavilion',
];

interface ExpressReportFormProps {
  onSubmit: (payload: IssueFormPayload) => Promise<void>;
  isSubmitting: boolean;
}

export const ExpressReportForm: React.FC<ExpressReportFormProps> = ({
  onSubmit,
  isSubmitting,
}) => {
  const { user } = useAuth();
  const [department, setDepartment] = useState<string>(user?.department || 'CSE');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Facilities & Maintenance');
  const [building, setBuilding] = useState<string>(POPULAR_BUILDINGS[0]);
  const [customBuilding, setCustomBuilding] = useState<string>('');
  const [isOtherBuilding, setIsOtherBuilding] = useState<boolean>(false);
  const [floorZone, setFloorZone] = useState('Ground Level / 1st Floor');
  const [specificLocation, setSpecificLocation] = useState('');
  const [urgency, setUrgency] = useState<IssueUrgency>('medium');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [customName, setCustomName] = useState<string | null>(null);
  const [customEmail, setCustomEmail] = useState<string | null>(null);
  const reporterName = customName ?? (user?.name || '');
  const reporterEmail = customEmail ?? (user?.email || '');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) {
      errs.title = 'Title is required';
    }
    if (!specificLocation.trim()) {
      errs.specificLocation = 'Location or room is required';
    }
    if (!description.trim()) {
      errs.description = 'Brief description is required';
    }
    if (isOtherBuilding && !customBuilding.trim()) {
      errs.building = 'Please enter building name';
    }
    if (!isAnonymous) {
      if (!reporterName.trim()) errs.reporterName = 'Name is required';
      if (!reporterEmail.trim() || !reporterEmail.includes('@'))
        errs.reporterEmail = 'Valid institutional email is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      title,
      category,
      department,
      urgency,
      building: isOtherBuilding ? customBuilding : building,
      floorZone,
      specificLocation,
      description,
      imageUrl,
      reporterName,
      reporterEmail,
      isAnonymous,
    });
  };

  return (
    <div className="bg-[#FFFBF7] rounded-xl border border-[#EBD0C2] shadow-2xs overflow-hidden">
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6">
        {/* Title */}
        <Input
          label="What is the problem?"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearError('title');
          }}
          error={errors.title}
        />

        {/* Semantic Radio Category Pills */}
        <fieldset>
          <legend className="text-xs font-medium text-[#3B1F14] block mb-2">
            Trade category <span className="text-[#E84A27]">*</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <label key={cat} className="cursor-pointer select-none">
                  <input
                    type="radio"
                    name="incident-category"
                    value={cat}
                    checked={isSelected}
                    onChange={() => setCategory(cat)}
                    className="sr-only"
                  />
                  <span
                    className={`inline-block px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                        : 'bg-white text-[#633B2B] border-[#E0BCA9] hover:border-[#FF8A5B]'
                    }`}
                  >
                    {cat}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Location & Department Section */}
        <div className="space-y-4 p-4 sm:p-5 bg-[#FFF8F4] rounded-xl border border-[#EBD0C2]">
          {/* Department Selection */}
          <div>
            <label htmlFor="express-department-select" className="text-xs font-medium text-[#3B1F14] block mb-1.5">
              Academic department / branch <span className="text-[#E84A27]">*</span>
            </label>
            <select
              id="express-department-select"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-10 px-3 border border-[#E0BCA9] rounded-lg bg-white text-[#3B1F14] text-xs font-medium focus:ring-1 focus:ring-[#E84A27] focus:border-[#E84A27]"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[#3B1F14] block mb-2">
              Select campus building <span className="text-[#E84A27]">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {POPULAR_BUILDINGS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setBuilding(b);
                    setIsOtherBuilding(false);
                    clearError('building');
                  }}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                    !isOtherBuilding && building === b
                      ? 'bg-[#3B1F14] text-white border-[#3B1F14] shadow-xs'
                      : 'bg-white text-[#633B2B] border-[#E0BCA9] hover:border-[#FF8A5B]'
                  }`}
                >
                  {b}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsOtherBuilding(true)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                  isOtherBuilding
                    ? 'bg-[#3B1F14] text-white border-[#3B1F14] shadow-xs'
                    : 'bg-white text-[#633B2B] border-[#E0BCA9] hover:border-[#FF8A5B]'
                }`}
              >
                + Other building
              </button>
            </div>
          </div>

          {isOtherBuilding && (
            <Input
              label="Campus building name"
              required
              value={customBuilding}
              onChange={(e) => {
                setCustomBuilding(e.target.value);
                clearError('building');
              }}
              error={errors.building}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <Input
              label="Floor / level"
              value={floorZone}
              onChange={(e) => setFloorZone(e.target.value)}
            />
            <Input
              label="Exact location or room number"
              required
              value={specificLocation}
              onChange={(e) => {
                setSpecificLocation(e.target.value);
                clearError('specificLocation');
              }}
              error={errors.specificLocation}
            />
          </div>
        </div>

        {/* Urgency Selector */}
        <fieldset>
          <legend className="text-xs font-medium text-[#3B1F14] block mb-2">
            Severity impact <span className="text-[#E84A27]">*</span>
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'low', label: 'Routine' },
              { id: 'medium', label: 'Medium' },
              { id: 'high', label: 'High priority' },
              { id: 'critical', label: 'Critical hazard' },
            ].map((u) => {
              const isSelected = urgency === u.id;
              return (
                <label key={u.id} className="cursor-pointer select-none">
                  <input
                    type="radio"
                    name="incident-urgency"
                    value={u.id}
                    checked={isSelected}
                    onChange={() => setUrgency(u.id as IssueUrgency)}
                    className="sr-only"
                  />
                  <span
                    className={`block text-center py-2 text-xs font-medium rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                        : 'bg-white text-[#633B2B] border-[#E0BCA9] hover:border-[#FF8A5B]'
                    }`}
                  >
                    {u.label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Description */}
        <Textarea
          label="Detailed description"
          required
          rows={3}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            clearError('description');
          }}
          error={errors.description}
        />

        {/* Photo Upload Dropzone */}
        <ImageDropzone value={imageUrl} onChange={setImageUrl} />

        {/* Reporter Attribution */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#FFF8F4] border border-[#EBD0C2] space-y-3">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 text-[#E84A27] rounded border-[#E0BCA9] focus:ring-[#E84A27]"
            />
            <span className="text-sm font-medium text-[#3B1F14]">
              File anonymously with physical plant operations
            </span>
          </label>

          {!isAnonymous && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <Input
                label="Full name"
                required={!isAnonymous}
                value={reporterName}
                onChange={(e) => {
                  setCustomName(e.target.value);
                  clearError('reporterName');
                }}
                error={errors.reporterName}
              />
              <Input
                label="Campus email"
                type="email"
                required={!isAnonymous}
                value={reporterEmail}
                onChange={(e) => {
                  setCustomEmail(e.target.value);
                  clearError('reporterEmail');
                }}
                error={errors.reporterEmail}
              />
            </div>
          )}
        </div>

        {/* Form Action */}
        <div className="pt-2">
          <ParticleButton
            type="submit"
            variant="primary"
            size="lg"
            status={isSubmitting ? 'pending' : 'idle'}
            pendingLabel="Dispatching work order..."
            successLabel="Work order submitted!"
            className="w-full font-semibold text-sm h-12"
          >
            Submit incident work order
          </ParticleButton>
        </div>
      </form>
    </div>
  );
};
