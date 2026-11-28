import React from 'react';
import { FileUpload } from '../kokonutui/FileUpload';

interface ImageDropzoneProps {
  value?: string;
  onChange: (dataUrl?: string) => void;
  error?: string;
  label?: string;
  hint?: string;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  value,
  onChange,
  error,
  label = 'Field photographic evidence',
  hint = '(optional)',
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-[#3B1F14]">
          {label} <span className="text-[#7D4D38] font-normal text-xs">{hint}</span>
        </label>
      </div>

      <FileUpload
        initialPreviewUrl={value}
        onFileSelect={(_file, base64Url) => onChange(base64Url)}
        onFileRemove={() => onChange(undefined)}
      />

      {error && (
        <p className="text-xs text-[#C22810] font-medium px-1" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
