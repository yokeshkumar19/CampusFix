import React from 'react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/campusfix-icon.png"
                alt="CampusFix"
                className="w-7 h-7 object-contain bg-white rounded-md p-0.5 shadow-2xs"
              />
              <span className="text-base font-extrabold text-white tracking-tight">
                Campus<span className="text-[#F95700]">Fix</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Institutional infrastructure incident reporting and maintenance tracking portal.
              Built for universities, colleges, and academic physical plant facilities.
            </p>
            <p className="text-[11px] text-slate-500">
              WCAG 2.1 AA Compliant • Flagsmith Experimentation Ready
            </p>
          </div>

          {/* Col 2 */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Campus Hotlines
            </h3>
            <ul className="space-y-2 text-xs">
              <li className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Facilities Dispatch</span>
                <span className="font-mono text-slate-300">ext. 4400</span>
              </li>
              <li className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Electrical Safety Desk</span>
                <span className="font-mono text-slate-300">ext. 4412</span>
              </li>
              <li className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Accessibility Assistance</span>
                <span className="font-mono text-slate-300">ext. 4880</span>
              </li>
              <li className="flex justify-between text-red-400 font-semibold pt-0.5">
                <span>Emergency Physical Threat</span>
                <span className="font-mono">ext. 9110</span>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Campus Zones
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>Science & Engineering Complex</li>
              <li>Hargrove Humanities Hall</li>
              <li>Founders Library & Study Commons</li>
              <li>Student Union & Dining Pavilion</li>
              <li>East Quad Residential Halls</li>
              <li>Fine Arts & Design Pavilion</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Feature Flagging Architecture
            </h3>
            <p className="text-xs leading-relaxed text-slate-400 mb-3">
              CampusFix is configured with Flagsmith feature management. The submission flow is
              dynamically routed between Variant A (Structured Guided Steps) and Variant B (Express Sheet)
              via the <code className="text-blue-400 font-mono">report_form_variant</code> flag.
            </p>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">// Environment ID</span>
              <br />
              VITE_FLAGSMITH_ENVIRONMENT_ID
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
          <p>&copy; {CURRENT_YEAR} Campus Physical Plant & Facilities Operations. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="text-slate-400">No telemetry without consent</span>
            <span>•</span>
            <span className="text-slate-400">Restrained Typography & Tone</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
