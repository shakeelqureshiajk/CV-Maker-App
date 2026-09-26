import React, { useRef, useState } from 'react';
import {
  PersonalInfo,
  ProfilePictureShape,
  ProfilePictureSize,
  AdditionalPersonalField,
} from '../types';
import { processImageShape } from '../lib/imageProcessor';
import {
  Camera,
  Upload,
  Trash2,
  Globe,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  User,
  Image as ImageIcon,
  Circle,
  Square,
  Plus,
  Calendar,
  Flag,
  Car,
  ShieldCheck,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

interface PersonalInfoSectionProps {
  personalInfo: PersonalInfo;
  onChange: (updated: PersonalInfo) => void;
  onImageFileSelected: (file: File | null) => void;
}

const PRESET_AVATARS = [
  {
    name: 'Executive Woman',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=faces&auto=format&q=80',
  },
  {
    name: 'Tech Lead Man',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=faces&auto=format&q=80',
  },
  {
    name: 'Consultant',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=faces&auto=format&q=80',
  },
];

const PRESET_OPTIONS = [
  { label: 'Date of Birth', placeholder: 'e.g. 15 March 1994', iconType: 'calendar' },
  { label: 'Nationality', placeholder: 'e.g. American / EU Citizen', iconType: 'flag' },
  { label: 'Driving License', placeholder: 'e.g. Class B (Clean)', iconType: 'car' },
  { label: 'GitHub', placeholder: 'e.g. github.com/username', iconType: 'github' },
  { label: 'Visa / Authorization', placeholder: 'e.g. Authorized to work in US / EU', iconType: 'shield' },
  { label: 'Languages', placeholder: 'e.g. English (Native), French (B2)', iconType: 'globe' },
  { label: 'Custom Option', placeholder: 'Enter detail value...', iconType: 'custom' },
];

export const PersonalInfoSection: React.FC<PersonalInfoSectionProps> = ({
  personalInfo,
  onChange,
  onImageFileSelected,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);

  const currentShape: ProfilePictureShape = personalInfo.profileImageShape || 'circle';
  const currentSize: ProfilePictureSize = personalInfo.profileImageSize || 'medium';
  const additionalFields = personalInfo.additionalFields || [];

  const handleFieldChange = (field: keyof PersonalInfo, value: any) => {
    onChange({
      ...personalInfo,
      [field]: value,
    });
  };

  const handleShapeChange = async (newShape: ProfilePictureShape) => {
    handleFieldChange('profileImageShape', newShape);
    if (personalInfo.profileImageUrl) {
      try {
        const processed = await processImageShape(personalInfo.profileImageUrl, newShape);
        onImageFileSelected(processed.file);
      } catch (err) {
        console.warn('Could not re-process image shape:', err);
      }
    }
  };

  const handleSizeChange = (newSize: ProfilePictureSize) => {
    handleFieldChange('profileImageSize', newSize);
  };

  const processSelectedFile = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      handleFieldChange('profileImageUrl', dataUrl);

      // Process transparent shape mask for Google Docs fidelity
      try {
        const processed = await processImageShape(dataUrl, currentShape);
        onImageFileSelected(processed.file);
      } catch (err) {
        onImageFileSelected(file);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processSelectedFile(file);
    }
  };

  const handleRemoveImage = () => {
    onImageFileSelected(null);
    handleFieldChange('profileImageUrl', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Additional Option handlers
  const handleAddOption = (preset: typeof PRESET_OPTIONS[0]) => {
    const newField: AdditionalPersonalField = {
      id: `opt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      label: preset.label === 'Custom Option' ? '' : preset.label,
      value: '',
      iconType: preset.iconType,
    };
    handleFieldChange('additionalFields', [...additionalFields, newField]);
    setShowAddMenu(false);
  };

  const handleUpdateOption = (id: string, updates: Partial<AdditionalPersonalField>) => {
    const updated = additionalFields.map((f) => (f.id === id ? { ...f, ...updates } : f));
    handleFieldChange('additionalFields', updated);
  };

  const handleRemoveOption = (id: string) => {
    const updated = additionalFields.filter((f) => f.id !== id);
    handleFieldChange('additionalFields', updated);
  };

  // Helper for shape border-radius
  const getShapeClass = (shape: ProfilePictureShape) => {
    switch (shape) {
      case 'circle':
        return 'rounded-full';
      case 'rounded':
        return 'rounded-2xl';
      case 'square':
        return 'rounded-none';
      default:
        return 'rounded-full';
    }
  };

  // Helper for preview size class
  const getSizeClass = (size: ProfilePictureSize) => {
    switch (size) {
      case 'small':
        return 'w-24 h-24';
      case 'large':
        return 'w-36 h-36';
      case 'medium':
      default:
        return 'w-30 h-30';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs mb-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Personal Information & Profile Photo
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Your contact details, profile photo customization, and personal options for the Google Doc CV.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Picture Upload & Customization Column */}
        <div className="lg:col-span-4 flex flex-col items-center justify-start p-5 bg-slate-50/80 rounded-xl border border-slate-200">
          <div className="w-full flex items-center justify-between mb-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Profile Picture
            </label>
            {personalInfo.profileImageUrl && (
              <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                Active
              </span>
            )}
          </div>

          {/* Picture Box with Live Shape and Size */}
          <div className="my-2 flex items-center justify-center min-h-[150px]">
            <div
              className={`relative border-2 transition-all flex items-center justify-center overflow-hidden group shadow-sm ${getSizeClass(
                currentSize
              )} ${getShapeClass(currentShape)} ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50 scale-105 ring-4 ring-blue-100'
                  : 'border-slate-300 hover:border-blue-400 bg-white'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {personalInfo.profileImageUrl ? (
                <>
                  <img
                    src={personalInfo.profileImageUrl}
                    alt="Profile Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-1.5 bg-white/95 rounded-full text-slate-800 hover:bg-white shadow-sm cursor-pointer"
                      title="Change picture"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="p-1.5 bg-red-600/90 rounded-full text-white hover:bg-red-700 shadow-sm cursor-pointer"
                      title="Remove picture"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div
                  className="flex flex-col items-center justify-center p-2 text-center cursor-pointer select-none"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-1 group-hover:text-blue-600 transition-colors">
                    <Camera className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">Upload Photo</span>
                </div>
              )}
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
            id="profile-picture-input"
          />

          {/* Action buttons (Replace / Upload / Link) */}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{personalInfo.profileImageUrl ? 'Change' : 'Upload'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>URL</span>
            </button>
          </div>

          {showUrlInput && (
            <div className="w-full mt-2">
              <input
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={
                  personalInfo.profileImageUrl.startsWith('http')
                    ? personalInfo.profileImageUrl
                    : ''
                }
                onChange={async (e) => {
                  const url = e.target.value;
                  handleFieldChange('profileImageUrl', url);
                  if (url) {
                    try {
                      const processed = await processImageShape(url, currentShape);
                      onImageFileSelected(processed.file);
                    } catch (err) {
                      onImageFileSelected(null);
                    }
                  }
                }}
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}

          {/* SHAPE & SIZE EDITING CONTROLS */}
          <div className="w-full mt-4 pt-3 border-t border-slate-200/90 space-y-3">
            {/* Picture Shape Selection */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1.5 text-center">
                Picture Shape
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => handleShapeChange('circle')}
                  className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    currentShape === 'circle'
                      ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  title="Circular Shape"
                >
                  <Circle className="w-3.5 h-3.5" />
                  <span>Circle</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShapeChange('rounded')}
                  className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    currentShape === 'rounded'
                      ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  title="Rounded Square Shape"
                >
                  <div className="w-3 h-3 border border-current rounded-xs" />
                  <span>Soft</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShapeChange('square')}
                  className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    currentShape === 'square'
                      ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  title="Square Shape"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Square</span>
                </button>
              </div>
            </div>

            {/* Picture Size Selection */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Picture Size
                </label>
                <span className="text-[10px] text-slate-400 font-mono">
                  {currentSize === 'small' ? '54pt' : currentSize === 'large' ? '90pt' : '72pt'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => handleSizeChange('small')}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    currentSize === 'small'
                      ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Small
                </button>
                <button
                  type="button"
                  onClick={() => handleSizeChange('medium')}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    currentSize === 'medium'
                      ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Medium
                </button>
                <button
                  type="button"
                  onClick={() => handleSizeChange('large')}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    currentSize === 'large'
                      ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Large
                </button>
              </div>
            </div>
          </div>

          {/* Sample Preset Avatars Picker */}
          <div className="mt-4 w-full pt-3 border-t border-slate-200/90">
            <span className="text-[11px] font-medium text-slate-500 block mb-2 text-center">
              Or pick a sample photo:
            </span>
            <div className="flex justify-center gap-2.5">
              {PRESET_AVATARS.map((avatar, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={async () => {
                    handleFieldChange('profileImageUrl', avatar.url);
                    try {
                      const processed = await processImageShape(avatar.url, currentShape);
                      onImageFileSelected(processed.file);
                    } catch (err) {
                      onImageFileSelected(null);
                    }
                  }}
                  className="relative rounded-full border-2 border-slate-200 hover:border-blue-500 overflow-hidden focus:outline-hidden cursor-pointer hover:scale-105 transition-all shadow-2xs"
                  title={avatar.name}
                >
                  <img src={avatar.url} alt={avatar.name} className="w-8 h-8 object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Text Fields & Additional Options Column */}
        <div className="lg:col-span-8 space-y-4">
          {/* Primary Name & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="cv-fullname-input"
                value={personalInfo.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                placeholder="e.g. Elena Rostova"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Professional Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="cv-title-input"
                value={personalInfo.professionalTitle}
                onChange={(e) => handleFieldChange('professionalTitle', e.target.value)}
                placeholder="e.g. Lead Software Architect"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                required
              />
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="email"
                  id="cv-email-input"
                  value={personalInfo.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="tel"
                  id="cv-phone-input"
                  value={personalInfo.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                />
              </div>
            </div>
          </div>

          {/* Location, Website, LinkedIn */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  id="cv-location-input"
                  value={personalInfo.location}
                  onChange={(e) => handleFieldChange('location', e.target.value)}
                  placeholder="San Francisco, CA"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Website / Portfolio
              </label>
              <div className="relative flex items-center">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  id="cv-website-input"
                  value={personalInfo.website}
                  onChange={(e) => handleFieldChange('website', e.target.value)}
                  placeholder="https://elenarostova.dev"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                LinkedIn Profile
              </label>
              <div className="relative flex items-center">
                <Linkedin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  id="cv-linkedin-input"
                  value={personalInfo.linkedin}
                  onChange={(e) => handleFieldChange('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/elena"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all"
                />
              </div>
            </div>
          </div>

          {/* ADDITIONAL OPTIONS IN PERSONAL DETAILS */}
          <div className="pt-3 pb-1 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Additional Personal Options
                </label>
                <span className="text-[10px] text-slate-400">
                  (Date of Birth, Nationality, Driving License, GitHub, Visa, etc.)
                </span>
              </div>

              {/* Add Option dropdown menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowAddMenu(!showAddMenu)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Option</span>
                  <ChevronDown className="w-3 h-3 text-blue-500 ml-0.5" />
                </button>

                {showAddMenu && (
                  <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Select Detail to Add
                    </div>
                    {PRESET_OPTIONS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleAddOption(preset)}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <span className="font-medium">{preset.label}</span>
                        <Plus className="w-3 h-3 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* List of currently active additional options */}
            {additionalFields.length === 0 ? (
              <div className="p-3 bg-slate-50/70 rounded-xl border border-dashed border-slate-200 text-center">
                <p className="text-xs text-slate-400">
                  No additional options added yet. Click{' '}
                  <strong className="text-slate-600 font-semibold">“Add Option”</strong> to include
                  details like Nationality, Date of Birth, GitHub, or Driving License.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {additionalFields.map((field) => (
                  <div
                    key={field.id}
                    className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                  >
                    <div className="w-36 sm:w-44 shrink-0">
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => handleUpdateOption(field.id, { label: e.target.value })}
                        placeholder="Option Label (e.g. Nationality)"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                      />
                    </div>

                    <div className="flex-1">
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => handleUpdateOption(field.id, { value: e.target.value })}
                        placeholder="Value (e.g. American, Full Clean, etc.)"
                        className="w-full px-2.5 py-1.5 text-xs text-slate-700 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveOption(field.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
                      title="Remove option"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Professional Summary */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Professional Summary
            </label>
            <textarea
              id="cv-summary-input"
              rows={3}
              value={personalInfo.summary}
              onChange={(e) => handleFieldChange('summary', e.target.value)}
              placeholder="Concise overview of your career accomplishments, leadership scope, and core specializations..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden transition-all resize-y"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
