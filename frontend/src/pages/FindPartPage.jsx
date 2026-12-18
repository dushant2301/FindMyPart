import { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  CloudUpload,
  FolderOpen,
  Info,
  MapPin,
  Search,
  Trash2,
} from 'lucide-react';
import { BearingIllustration, IndustrialPartIcon } from '../components/BrandMark';
import { DEMO_PART_PRESETS } from '../data/mockData';

export function FindPartPage({ onFindSuppliers }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(DEMO_PART_PRESETS[0]);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [showDemoResult, setShowDemoResult] = useState(false);

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPreview(reader.result);
      setUploadedFileName(file.name);
      setShowDemoResult(true);
      setIsConfirmed(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleRemoveImage = () => {
    setUploadedPreview(null);
    setUploadedFileName('');
    setUploadError('');
    setIsConfirmed(false);
    setShowDemoResult(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleSampleDemoPreview = (preset) => {
    setSelectedPreset(preset);
    setShowDemoResult(true);
    setIsConfirmed(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-[#001B1B]/80 text-[#b8c675]">
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">Find My Part</h1>
            <p className="text-xs text-zinc-300">
              Upload or photograph a spare part to preview identification details.
            </p>
          </div>
        </div>

        <span className="rounded-md border border-white/15 bg-[#001B1B]/80 px-3 py-1 text-xs font-medium text-zinc-300">
          Part 2 UI Demonstration Mode
        </span>
      </header>

      {/* Upload Panel */}
      <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => processFile(e.target.files?.[0])}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => processFile(e.target.files?.[0])}
          className="hidden"
        />

        {!uploadedPreview ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-md border border-dashed p-8 text-center transition-colors ${
              isDragging
                ? 'border-[#89964E] bg-[#002929]/90'
                : 'border-white/20 bg-[#002929]/60 hover:border-[#89964E]'
            }`}
          >
            <CloudUpload className="mx-auto h-9 w-9 text-[#b8c675]" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium text-zinc-100">
              Drag and drop your spare-part image here
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              or choose an upload option below
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Browse Image
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5 text-zinc-300" />
                Use Camera
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-white/15 bg-[#002929]/75 p-5 flex flex-col sm:flex-row items-center gap-5">
            <div className="h-32 w-32 shrink-0 overflow-hidden rounded-md border border-white/15 bg-[#001B1B] flex items-center justify-center p-2">
              <img
                src={uploadedPreview}
                alt={uploadedFileName || 'Uploaded spare part preview'}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="flex-1 space-y-2 text-center sm:text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-[#b8c675]">
                Image Preview Ready
              </p>
              <p className="text-sm font-semibold text-zinc-100 break-all">
                {uploadedFileName}
              </p>
              <p className="text-xs text-zinc-300">
                Preview loaded locally in browser. Below is a clearly labelled demonstration
                identification layout.
              </p>
              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-md border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-white/10 cursor-pointer"
                >
                  Change Image
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-400/40 bg-red-950/60 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-950/80 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Image
                </button>
              </div>
            </div>
          </div>
        )}

        {uploadError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-red-400/40 bg-red-950/70 px-4 py-2.5 text-xs font-medium text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Upload Instructions */}
        <div className="rounded-md border border-white/15 bg-[#002929]/75 p-4 text-xs text-zinc-100 space-y-1.5">
          <p className="font-semibold flex items-center gap-1.5">
            <Info className="h-4 w-4 text-[#b8c675]" strokeWidth={1.75} />
            Upload Instructions
          </p>
          <ul className="list-disc pl-5 space-y-0.5 text-zinc-300">
            <li>Use JPG, PNG, or WEBP photos with clear lighting and minimal background clutter.</li>
            <li>Capture stamped part numbers, bearing codes, or nameplate ratings if visible.</li>
            <li>AI image recognition is not yet connected; selecting an image shows a demonstration layout only.</li>
          </ul>
        </div>

        {/* Optional Sample Layout Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-xs">
          <span className="font-medium text-zinc-400">Preview demonstration layout:</span>
          <div className="flex flex-wrap gap-2">
            {DEMO_PART_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSampleDemoPreview(preset)}
                className={`rounded-md border px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                  showDemoResult && selectedPreset.id === preset.id
                    ? 'border-[#89964E] bg-[#89964E] text-[#001A1A] font-semibold'
                    : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                }`}
              >
                {preset.partName}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Demonstration Identification Result Layout */}
      {showDemoResult && (
        <section className="rounded-md border border-white/15 bg-[#001B1B]/80 backdrop-blur-xs p-6 space-y-5">
          <div className="rounded-md border border-white/15 bg-[#002929]/75 px-4 py-3 text-xs text-zinc-300">
            <span className="font-medium text-zinc-100">Demonstration State Only:</span> Gemini API
            image recognition is not integrated in Part 2. The specification card below is a sample
            preview layout, not a live AI inference.
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-md border border-white/15 bg-[#002929]/75 p-6 space-y-3">
              {uploadedPreview ? (
                <img
                  src={uploadedPreview}
                  alt="Uploaded component"
                  className="h-36 w-36 object-contain rounded-md"
                />
              ) : selectedPreset.iconType === 'bearing' ? (
                <BearingIllustration className="h-36 w-36" />
              ) : (
                <IndustrialPartIcon type={selectedPreset.iconType} className="h-24 w-24 text-[#b8c675]" />
              )}
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Sample Demonstration Card
              </span>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-zinc-50">{selectedPreset.partName}</h2>
                <span className="rounded border border-white/15 bg-[#002929] px-2.5 py-1 text-xs font-medium text-[#b8c675]">
                  {selectedPreset.confidence}
                </span>
              </div>

              <dl className="divide-y divide-white/10 rounded-md border border-white/15 bg-[#002929]/60 px-4 text-xs sm:text-sm">
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">Part Name</dt>
                  <dd className="font-medium text-zinc-100 text-right">{selectedPreset.partName}</dd>
                </div>
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">Category</dt>
                  <dd className="font-medium text-zinc-100 text-right">{selectedPreset.category}</dd>
                </div>
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">Possible Manufacturer</dt>
                  <dd className="font-medium text-zinc-100 text-right">
                    {selectedPreset.manufacturer}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">Possible Model Number</dt>
                  <dd className="font-mono font-medium text-zinc-100 text-right">
                    {selectedPreset.modelNumber}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">Specifications</dt>
                  <dd className="font-medium text-zinc-100 text-right">{selectedPreset.specs}</dd>
                </div>
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">Identification Confidence</dt>
                  <dd className="font-medium text-zinc-100 text-right">
                    {selectedPreset.confidence}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5 gap-4">
                  <dt className="font-medium text-zinc-400">PartLink Unique ID</dt>
                  <dd className="font-mono font-semibold text-[#b8c675] text-right">
                    {selectedPreset.partLinkId}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsConfirmed(true)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    isConfirmed
                      ? 'border-emerald-500/60 bg-emerald-700 text-white'
                      : 'border-white/20 bg-white/5 text-zinc-100 hover:bg-white/10'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  {isConfirmed ? 'Identification Confirmed' : 'Confirm Identification'}
                </button>

                <button
                  type="button"
                  onClick={() => onFindSuppliers(selectedPreset)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#89964E] px-4 py-2 text-xs font-semibold text-[#001A1A] hover:bg-[#9AA85A] transition-colors cursor-pointer"
                >
                  <MapPin className="h-4 w-4" strokeWidth={1.75} />
                  Find Nearby Suppliers
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
