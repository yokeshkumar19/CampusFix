import React, { useState } from 'react';
import { DEPARTMENTS, type IssueFormPayload, type IssueCategory, type IssueUrgency } from '../../types/issue';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { Select } from '../common/Select';
import { ImageDropzone } from './ImageDropzone';
import { ParticleButton } from '../kokonutui/ParticleButton';

const CATEGORIES: { id: IssueCategory; label: string; desc: string }[] = [
  {
    id: 'Facilities & Maintenance',
    label: 'Facilities & Structural',
    desc: 'Doors, windows, locks, furniture, railings, and structural maintenance',
  },
  {
    id: 'Electrical & Power',
    label: 'Electrical & Lighting',
    desc: 'Power outlets, wiring, circuit breakers, light fixtures, and sparks',
  },
  {
    id: 'Plumbing & Water',
    label: 'Plumbing & Water Supply',
    desc: 'Leaks, drains, restrooms, water fountains, and emergency shutoffs',
  },
  {
    id: 'HVAC & Temperature',
    label: 'HVAC & Climate Control',
    desc: 'Heating, steam valves, excessive heat, air conditioning, and ventilation',
  },
  {
    id: 'IT & AV Equipment',
    label: 'IT & Classroom AV',
    desc: 'Projectors, display panels, podium consoles, and network jacks',
  },
  {
    id: 'Safety & Accessibility',
    label: 'Safety & Accessibility',
    desc: 'ADA ramps, automatic doors, emergency call boxes, and tripping hazards',
  },
];

const BUILDINGS = [
  'Science & Engineering Complex',
  'Hargrove Humanities Hall',
  'Founders Library & Study Commons',
  'Student Union & Dining Pavilion',
  'East Quad Residential Tower B',
  'Athletics & Recreation Center',
  'Fine Arts & Design Pavilion',
];

interface GuidedReportFormProps {
  onSubmit: (payload: IssueFormPayload) => Promise<void>;
  isSubmitting: boolean;
}

export const GuidedReportForm: React.FC<GuidedReportFormProps> = ({
  onSubmit,
  isSubmitting,
}) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [department, setDepartment] = useState<string>(user?.department || 'CSE');
  const [category, setCategory] = useState<IssueCategory>('Facilities & Maintenance');
  const [building, setBuilding] = useState<string>(BUILDINGS[0]);
  const [floorZone, setFloorZone] = useState<string>('Ground Level / 1st Floor');
  const [specificLocation, setSpecificLocation] = useState<string>('');

  const [title, setTitle] = useState<string>('');
  const [urgency, setUrgency] = useState<IssueUrgency>('medium');
  const [description, setDescription] = useState<string>('');

  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string | null>(null);
  const [customEmail, setCustomEmail] = useState<string | null>(null);
  const reporterName = customName ?? (user?.name || '');
  const reporterEmail = customEmail ?? (user?.email || '');

  // Errors state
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

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!specificLocation.trim()) {
      errs.specificLocation = 'Please provide the specific room or landmark location.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) {
      errs.title = 'Please provide an issue summary title.';
    }
    if (!description.trim()) {
      errs.description = 'Please describe the problem details for facilities triage.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!isAnonymous) {
      if (!reporterName.trim()) {
        errs.reporterName = 'Reporter name is required for non-anonymous tickets.';
      }
      if (!reporterEmail.trim() || !reporterEmail.includes('@')) {
        errs.reporterEmail = 'Please provide a valid institutional email.';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    await onSubmit({
      title,
      category,
      department,
      urgency,
      building,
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
      {/* Stepper Progress Bar */}
      <nav aria-label="Submission progress" className="border-b border-[#EBD0C2] px-3 sm:px-6 py-3 sm:py-4 bg-[#FAEAE0]/60">
        <ol className="flex items-center justify-between w-full max-w-xl mx-auto">
          <li className="flex items-center gap-1.5 sm:gap-2.5">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 transition-colors ${
                currentStep >= 1 ? 'bg-[#E84A27] text-white shadow-xs font-semibold' : 'bg-[#EBD0C2] text-[#7D4D38]'
              }`}
            >
              1
            </span>
            <span className={`text-xs ${currentStep >= 1 ? 'text-[#3B1F14] font-medium' : 'text-[#7D4D38]'}`}>
              <span className="sm:hidden">Venue</span>
              <span className="hidden sm:inline">Venue & classification</span>
            </span>
          </li>
          <div className="flex-1 h-px bg-[#E0BCA9] mx-2 sm:mx-4" aria-hidden="true" />
          <li className="flex items-center gap-1.5 sm:gap-2.5">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 transition-colors ${
                currentStep >= 2 ? 'bg-[#E84A27] text-white shadow-xs font-semibold' : 'bg-[#EBD0C2] text-[#7D4D38]'
              }`}
            >
              2
            </span>
            <span className={`text-xs ${currentStep >= 2 ? 'text-[#3B1F14] font-medium' : 'text-[#7D4D38]'}`}>
              <span className="sm:hidden">Details</span>
              <span className="hidden sm:inline">Incident details</span>
            </span>
          </li>
          <div className="flex-1 h-px bg-[#E0BCA9] mx-2 sm:mx-4" aria-hidden="true" />
          <li className="flex items-center gap-1.5 sm:gap-2.5">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 transition-colors ${
                currentStep === 3 ? 'bg-[#E84A27] text-white shadow-xs font-semibold' : 'bg-[#EBD0C2] text-[#7D4D38]'
              }`}
            >
              3
            </span>
            <span className={`text-xs ${currentStep === 3 ? 'text-[#3B1F14] font-medium' : 'text-[#7D4D38]'}`}>
              <span className="sm:hidden">Review</span>
              <span className="hidden sm:inline">Evidence & review</span>
            </span>
          </li>
        </ol>
      </nav>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 animate-fade-in">
        {/* STEP 1: CATEGORY & LOCATION */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#3B1F14] tracking-tight">
                Where is the problem located?
              </h2>
              <p className="text-xs text-[#7D4D38] mt-1 leading-relaxed">
                Select the physical trade category and exact campus venue.
              </p>
            </div>

            {/* Category selection */}
            <fieldset>
              <legend className="text-xs font-medium text-[#3B1F14] mb-2.5 block">
                Trade classification <span className="text-[#E84A27]">*</span>
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <label key={cat.id} className="cursor-pointer select-none">
                      <input
                        type="radio"
                        name="guided-category"
                        value={cat.id}
                        checked={isSelected}
                        onChange={() => setCategory(cat.id)}
                        className="sr-only"
                      />
                      <div
                        className={`p-3.5 rounded-lg border transition-colors text-sm ${
                          isSelected
                            ? 'border-[#E84A27] bg-[#FFF0EB] shadow-xs ring-1 ring-[#E84A27]'
                            : 'border-[#E0BCA9] hover:border-[#FF8A5B] bg-white'
                        }`}
                      >
                        <div className="font-semibold text-[#3B1F14] flex items-center justify-between">
                          <span>{cat.label}</span>
                          {isSelected && <span className="text-[#E84A27] font-medium text-xs">• Selected</span>}
                        </div>
                        <p className="text-[#7D4D38] text-xs mt-1 leading-relaxed">{cat.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Location selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="sm:col-span-2">
                <label htmlFor="guided-department-select" className="text-xs font-medium text-[#3B1F14] block mb-1.5">
                  Academic department / branch <span className="text-[#E84A27]">*</span>
                </label>
                <select
                  id="guided-department-select"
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

              <Select
                label="Campus building"
                required
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                options={BUILDINGS.map((b) => ({ value: b, label: b }))}
              />
              <Select
                label="Floor / level"
                required
                value={floorZone}
                onChange={(e) => setFloorZone(e.target.value)}
                options={[
                  { value: 'Basement / Sub-level', label: 'Basement / Sub-level' },
                  { value: 'Ground Level / 1st Floor', label: 'Ground Level / 1st Floor' },
                  { value: '2nd Floor', label: '2nd Floor' },
                  { value: '3rd Floor', label: '3rd Floor' },
                  { value: '4th Floor & Above', label: '4th Floor & Above' },
                  { value: 'Exterior Perimeter & Grounds', label: 'Exterior Perimeter & Grounds' },
                ]}
              />
            </div>

            <Input
              label="Specific room, hallway, or landmark"
              required
              value={specificLocation}
              onChange={(e) => {
                setSpecificLocation(e.target.value);
                clearError('specificLocation');
              }}
              error={errors.specificLocation}
              helperText="Help technicians locate the issue quickly without calling."
            />
          </div>
        )}

        {/* STEP 2: ISSUE DETAILS */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#3B1F14] tracking-tight">
                Describe the incident
              </h2>
              <p className="text-xs text-[#7D4D38] mt-1 leading-relaxed">
                Provide clear operational details and rate the hazard severity.
              </p>
            </div>

            <Input
              label="Issue summary title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError('title');
              }}
              error={errors.title}
              helperText="A concise one-line summary for dispatchers."
            />

            {/* Urgency selection */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-[#3B1F14] block">
                Severity assessment level <span className="text-[#E84A27]">*</span>
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'low', label: 'Routine', hint: 'No disruption' },
                  { id: 'medium', label: 'Medium', hint: 'Classroom inconvenience' },
                  { id: 'high', label: 'High priority', hint: 'Active leak / hazard' },
                  { id: 'critical', label: 'Critical hazard', hint: 'Sparks, fire, health risk' },
                ].map((lvl) => {
                  const isSelected = urgency === lvl.id;
                  return (
                    <label key={lvl.id} className="cursor-pointer select-none">
                      <input
                        type="radio"
                        name="guided-urgency"
                        value={lvl.id}
                        checked={isSelected}
                        onChange={() => setUrgency(lvl.id as IssueUrgency)}
                        className="sr-only"
                      />
                      <div
                        className={`p-3 rounded-lg border text-left text-xs transition-colors ${
                          isSelected
                            ? 'border-[#E84A27] bg-[#FFF0EB] ring-1 ring-[#E84A27]'
                            : 'border-[#E0BCA9] bg-white hover:border-[#FF8A5B]'
                        }`}
                      >
                        <p className="text-[#3B1F14] font-semibold">{lvl.label}</p>
                        <p className="text-[11px] text-[#7D4D38] mt-0.5 leading-snug">{lvl.hint}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <Textarea
              label="Detailed description"
              required
              rows={4}
              maxCharacters={800}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError('description');
              }}
              error={errors.description}
            />

            {/* Photographic Evidence Attachment in Step 2 */}
            <div className="pt-2">
              <ImageDropzone
                value={imageUrl}
                onChange={setImageUrl}
                label="Incident photo / evidence"
                hint="(optional — attach camera photo showing damage, leak, or hazard)"
              />
            </div>
          </div>
        )}

        {/* STEP 3: EVIDENCE & ATTRIBUTION */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#3B1F14] tracking-tight">
                Evidence & verification
              </h2>
              <p className="text-xs text-[#7D4D38] mt-1 leading-relaxed">
                Confirm photographic evidence and reporter contact information.
              </p>
            </div>

            <ImageDropzone
              value={imageUrl}
              onChange={setImageUrl}
              label="Field photographic evidence"
              hint={imageUrl ? '(photo attached — click change or remove to update)' : '(optional)'}
            />

            {/* Attribution toggle */}
            <div className="p-4 rounded-xl bg-[#FFF8F4] border border-[#EBD0C2] space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 text-[#E84A27] rounded border-[#E0BCA9] focus:ring-[#E84A27]"
                />
                <span className="text-sm font-medium text-[#3B1F14]">
                  Submit anonymously to facilities operations
                </span>
              </label>

              {!isAnonymous && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <Input
                    label="Reporter full name"
                    required={!isAnonymous}
                    value={reporterName}
                    onChange={(e) => {
                      setCustomName(e.target.value);
                      clearError('reporterName');
                    }}
                    error={errors.reporterName}
                  />
                  <Input
                    label="Campus email address"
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

            {/* Pre-submission Summary Review */}
            <div className="p-4 rounded-xl border border-[#EBD0C2] bg-white text-xs space-y-2">
              <p className="font-semibold text-[#3B1F14] text-xs">Ticket review summary:</p>
              <div className="grid grid-cols-2 gap-3 text-xs text-[#633B2B]">
                <div>
                  <span className="text-[#825440] font-medium">Venue:</span> {building} ({specificLocation})
                </div>
                <div>
                  <span className="text-[#825440] font-medium">Category:</span> {category}
                </div>
                <div>
                  <span className="text-[#825440] font-medium">Urgency:</span> {urgency}
                </div>
                <div>
                  <span className="text-[#825440] font-medium">Evidence:</span>{' '}
                  {imageUrl ? (
                    <span className="font-semibold text-[#20834B] inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#20834B]"></span>
                      Photo attached
                    </span>
                  ) : (
                    <span className="text-[#A0705B]">None attached</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#EBD0C2] flex items-center justify-between">
          {currentStep > 1 ? (
            <Button type="button" variant="outline" size="sm" onClick={handleBack} disabled={isSubmitting}>
              ← Back
            </Button>
          ) : (
            <div />
          )}

          {currentStep < 3 ? (
            <Button type="button" variant="primary" size="md" onClick={handleNext}>
              Next step →
            </Button>
          ) : (
            <ParticleButton
              type="submit"
              variant="primary"
              size="lg"
              status={isSubmitting ? 'pending' : 'idle'}
              pendingLabel="Dispatching work order..."
              successLabel="Report submitted!"
              className="font-semibold text-sm h-11 px-6"
            >
              Submit incident report
            </ParticleButton>
          )}
        </div>
      </form>
    </div>
  );
};
