import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import { Upload, X, Check, Camera } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface FileUploadProps {
  onFileSelect?: (file: File, base64Url: string) => void;
  onFileRemove?: () => void;
  acceptedFileTypes?: string[];
  maxFileSize?: number; // bytes
  initialPreviewUrl?: string;
  className?: string;
}

const DEFAULT_MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB max raw input

const formatBytes = (bytes: number): string => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/**
 * Client-side canvas compression/optimization.
 * Resizes large camera photos to a max 1600px dimension and converts to JPEG,
 * compressing 10MB+ camera shots down to ~150KB-250KB for fast uploads and quota safety.
 */
const optimizeImageFile = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = (e) => {
      const src = e.target?.result as string;
      if (!src) {
        resolve('');
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const MAX_DIM = 1600;
        let width = img.width;
        let height = img.height;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        resolve(compressed);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
};

const DEFAULT_ACCEPTED_TYPES = [
  'image/*',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
];

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onFileRemove,
  acceptedFileTypes = DEFAULT_ACCEPTED_TYPES,
  maxFileSize = DEFAULT_MAX_FILE_SIZE,
  initialPreviewUrl,
  className,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPreviewUrl || null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Dedicated refs: one for direct camera capture, one for gallery/file browsing
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const acceptAttribute = acceptedFileTypes.join(',');

  // Synchronize internal state if parent prop changes
  useEffect(() => {
    if (initialPreviewUrl) {
      setPreviewUrl(initialPreviewUrl);
    } else {
      setPreviewUrl(null);
      setSelectedFile(null);
    }
  }, [initialPreviewUrl]);

  const processFile = useCallback(
    (file: File) => {
      setErrorMessage(null);

      // Validate image by MIME type prefix or extension
      const isImage =
        file.type.startsWith('image/') ||
        /\.(jpe?g|png|webp|gif|heic|heif|bmp|svg)$/i.test(file.name);

      if (!isImage) {
        setErrorMessage('Please upload a valid image file (JPEG, PNG, WebP, or HEIC).');
        return;
      }

      // Validate size
      if (file.size > maxFileSize) {
        setErrorMessage(`File is too large. Max size is ${formatBytes(maxFileSize)}.`);
        return;
      }

      setSelectedFile(file);

      // Optimize and convert to lightweight Base64
      optimizeImageFile(file).then((base64) => {
        if (!base64) return;
        setPreviewUrl(base64);
        if (onFileSelect) {
          onFileSelect(file, base64);
        }
      });
    },
    [maxFileSize, onFileSelect]
  );

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
    }
    if (onFileRemove) {
      onFileRemove();
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      {/* Native camera capture input (directly triggers mobile camera shutter) */}
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleInputChange}
        accept="image/*"
        capture="environment"
        className="hidden"
        aria-label="Take incident photo with camera"
      />

      {/* Native file/gallery input */}
      <input
        type="file"
        ref={galleryInputRef}
        onChange={handleInputChange}
        accept={acceptAttribute}
        className="hidden"
        aria-label="Choose photo from library or files"
      />

      {/* Main Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-xl border border-dashed transition-colors',
          previewUrl
            ? 'border-[#E0BCA9] bg-white'
            : 'border-[#E0BCA9] bg-[#FFFBF7] hover:bg-[#FFF5EF] hover:border-[#D49880]',
          isDragging && 'border-[#E84A27] bg-[#FFF0EB]'
        )}
      >
        {previewUrl ? (
          <div className="w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#EBD0C2] bg-[#FAEAE0] shrink-0">
                <img
                  src={previewUrl}
                  alt="Incident evidence preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3B1F14] truncate">
                  <Check className="w-3.5 h-3.5 text-[#20834B] shrink-0" />
                  <span className="truncate">{selectedFile?.name || 'Evidence photo attached'}</span>
                </div>
                <div className="text-[11px] text-[#7D4D38] font-mono mt-0.5">
                  {selectedFile ? formatBytes(selectedFile.size) : 'Ready for dispatch'}
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="text-[#E84A27] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Camera className="w-3 h-3" />
                    <span>Retake photo</span>
                  </button>
                  <span className="text-[#E0BCA9]">•</span>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="text-[#7D4D38] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Choose different</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemove}
              className="p-2 text-[#7D4D38] hover:text-[#C22810] rounded-lg hover:bg-[#FAEAE0] transition-colors shrink-0 cursor-pointer"
              title="Remove attached photo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-3 w-full">
            {/* Primary Action Buttons for Mobile & Desktop */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E84A27] text-white hover:bg-[#D43C1B] active:bg-[#BF3213] text-xs font-semibold shadow-xs cursor-pointer transition-all active:scale-[0.98]"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Take photo</span>
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#3B1F14] hover:bg-[#FAEAE0] border border-[#E0BCA9] text-xs font-semibold shadow-2xs cursor-pointer transition-all active:scale-[0.98]"
              >
                <Upload className="w-4 h-4 shrink-0 text-[#7D4D38]" />
                <span>Upload from gallery</span>
              </button>
            </div>

            <p className="text-[11px] text-[#7D4D38]">
              Tap to capture with camera, pick from files, or drag & drop here (auto-optimized)
            </p>
          </div>
        )}
      </div>

      {errorMessage && (
        <p className="text-xs text-[#C22810] font-medium px-1" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
