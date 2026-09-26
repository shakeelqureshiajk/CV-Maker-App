import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { CVFormData, GenerationResult, DocumentTemplateId, LayoutFormatId } from './types';
import { sampleCVData } from './data/sampleCV';
import { getTemplateConfig } from './data/templates';
import { getLayoutConfig } from './data/layouts';
import {
  initAuth,
  googleSignIn,
  logout,
  getAccessToken,
  setAccessToken,
} from './lib/firebase';
import { uploadImageToDriveStorage, uploadImageToBackendTemp } from './lib/imageStorage';
import { Header } from './components/Header';
import { LayoutSelector } from './components/LayoutSelector';
import { TemplateSelector } from './components/TemplateSelector';
import { PersonalInfoSection } from './components/PersonalInfoSection';
import { ExperienceSection } from './components/ExperienceSection';
import { EducationSection } from './components/EducationSection';
import { SkillsSection } from './components/SkillsSection';
import { CVPreviewModal } from './components/CVPreviewModal';
import { GenerationModal } from './components/GenerationModal';
import { FileText, Sparkles, CheckCircle, ShieldCheck, ArrowRight } from 'lucide-react';

const INITIAL_EMPTY_CV: CVFormData = {
  personalInfo: {
    fullName: '',
    professionalTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    summary: '',
    profileImageUrl: '',
  },
  experiences: [
    {
      id: 'exp-init-1',
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bullets: [''],
    },
  ],
  education: [
    {
      id: 'edu-init-1',
      degree: '',
      school: '',
      location: '',
      startDate: '',
      endDate: '',
      highlights: [''],
    },
  ],
  skills: [
    {
      id: 'skill-init-1',
      name: 'Technical Skills',
      skills: [],
    },
  ],
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Form state (pre-loaded with sample for great first-time impression)
  const [selectedLayoutId, setSelectedLayoutId] = useState<LayoutFormatId>('two-column-sidebar');
  const [selectedTemplateId, setSelectedTemplateId] = useState<DocumentTemplateId>('modern-executive');
  const [cvData, setCvData] = useState<CVFormData>({
    ...sampleCVData,
    templateId: 'modern-executive',
    layoutId: 'two-column-sidebar',
  });
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);

  // Modals & Generation state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [statusStep, setStatusStep] = useState<
    'idle' | 'uploading_image' | 'generating_doc' | 'success' | 'error'
  >('idle');
  const [genResult, setGenResult] = useState<GenerationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setTokenState(accessToken);
        setAccessToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setNeedsAuth(true);
        setTokenState(null);
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setTokenState(result.accessToken);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err: any) {
      console.error('Google Sign In failed:', err);
      setErrorMessage(
        err.message || 'Failed to sign in with Google. Please check popup permissions.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setTokenState(null);
      setNeedsAuth(true);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleLoadSample = () => {
    setCvData({
      ...sampleCVData,
      templateId: selectedTemplateId,
    });
    setSelectedImageFile(null);
    setValidationError(null);
  };

  const handleGenerate = async () => {
    setValidationError(null);

    // Validation
    if (!cvData.personalInfo.fullName.trim()) {
      setValidationError('Please provide candidate Full Name.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Auth check
    let currentToken = token || getAccessToken();
    if (!currentToken) {
      try {
        setIsLoggingIn(true);
        const authRes = await googleSignIn();
        if (!authRes?.accessToken) {
          setIsLoggingIn(false);
          return;
        }
        currentToken = authRes.accessToken;
        setTokenState(currentToken);
        setUser(authRes.user);
        setNeedsAuth(false);
      } catch (authErr: any) {
        console.error('Authentication required:', authErr);
        setIsLoggingIn(false);
        setErrorMessage('Google Authentication required to create documents in Google Drive.');
        setIsGenModalOpen(true);
        setStatusStep('error');
        return;
      } finally {
        setIsLoggingIn(false);
      }
    }

    setIsGenModalOpen(true);
    setErrorMessage(null);

    try {
      let finalImageUrl = cvData.personalInfo.profileImageUrl;

      // 1. Image Upload: Upload to temporary storage / Google Drive if a local file was selected
      if (selectedImageFile) {
        setStatusStep('uploading_image');
        try {
          // Attempt Google Drive upload (since drive.file scope is authorized)
          finalImageUrl = await uploadImageToDriveStorage(selectedImageFile, currentToken);
        } catch (driveErr) {
          console.warn('Drive image upload fallback to backend temporary storage:', driveErr);
          try {
            finalImageUrl = await uploadImageToBackendTemp(
              cvData.personalInfo.profileImageUrl,
              selectedImageFile.name,
              selectedImageFile.type
            );
          } catch (backendErr) {
            console.warn('Backend image upload skipped:', backendErr);
            // Non-blocking: document generation proceeds even without profile image
          }
        }
      } else if (finalImageUrl && finalImageUrl.startsWith('data:')) {
        setStatusStep('uploading_image');
        try {
          finalImageUrl = await uploadImageToBackendTemp(
            finalImageUrl,
            `profile_${cvData.personalInfo.profileImageShape || 'circle'}.png`,
            'image/png'
          );
        } catch (backendErr) {
          console.warn('Backend image upload fallback failed:', backendErr);
        }
      }

      // 2. Google Docs API Engine: Generate Document
      setStatusStep('generating_doc');

      const response = await fetch('/api/generate-doc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentToken}`,
        },
        body: JSON.stringify({
          cvData: {
            ...cvData,
            templateId: selectedTemplateId,
            layoutId: selectedLayoutId,
            personalInfo: {
              ...cvData.personalInfo,
              profileImageUrl: finalImageUrl,
            },
          },
          templateId: selectedTemplateId,
          layoutId: selectedLayoutId,
          profileImageUrl: finalImageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate Google Doc');
      }

      setGenResult(data);
      setStatusStep('success');
    } catch (err: any) {
      console.error('Generation Error:', err);
      setErrorMessage(err.message || 'An unexpected error occurred while generating the document.');
      setStatusStep('error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Sticky Header */}
      <Header
        user={user}
        needsAuth={needsAuth}
        isLoggingIn={isLoggingIn}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onLoadSample={handleLoadSample}
        onOpenPreview={() => setIsPreviewOpen(true)}
        onGenerate={handleGenerate}
        isGenerating={statusStep === 'uploading_image' || statusStep === 'generating_doc'}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Auth Notice Card if Not Signed In */}
        {needsAuth && (
          <div className="mb-8 p-5 bg-gradient-to-r from-blue-50 to-indigo-50/60 border border-blue-200/80 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Google Drive & Docs Permission
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Sign in to grant permission to create the beautifully formatted CV directly in your Google Drive.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              id="google-connect-banner-btn"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer"
            >
              <span>{isLoggingIn ? 'Connecting...' : 'Connect Google Docs'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Validation Alert */}
        {validationError && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-medium flex items-center justify-between">
            <span>{validationError}</span>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              className="text-amber-600 hover:text-amber-800 font-bold ml-2"
            >
              ✕
            </button>
          </div>
        )}

        {/* Canva-Style Layout Format Selection */}
        <LayoutSelector
          selectedLayoutId={selectedLayoutId}
          onSelectLayout={(newLayoutId) => {
            setSelectedLayoutId(newLayoutId);
            setCvData((prev) => ({ ...prev, layoutId: newLayoutId }));
          }}
          pageCountMode={cvData.pageCountMode || 'auto'}
          onSelectPageCountMode={(mode) => {
            setCvData((prev) => ({ ...prev, pageCountMode: mode }));
          }}
          onPreviewRequested={() => setIsPreviewOpen(true)}
        />

        {/* Template & Document Style Selection */}
        <TemplateSelector
          selectedTemplateId={selectedTemplateId}
          onSelectTemplate={(newId) => {
            setSelectedTemplateId(newId);
            setCvData((prev) => ({ ...prev, templateId: newId }));
          }}
          onPreviewRequested={() => setIsPreviewOpen(true)}
        />

        {/* Form Sections */}
        <PersonalInfoSection
          personalInfo={cvData.personalInfo}
          onChange={(updated) => setCvData({ ...cvData, personalInfo: updated })}
          onImageFileSelected={(file) => setSelectedImageFile(file)}
        />

        <ExperienceSection
          experiences={cvData.experiences}
          onChange={(updated) => setCvData({ ...cvData, experiences: updated })}
        />

        <EducationSection
          education={cvData.education}
          onChange={(updated) => setCvData({ ...cvData, education: updated })}
        />

        <SkillsSection
          skills={cvData.skills}
          onChange={(updated) => setCvData({ ...cvData, skills: updated })}
        />

        {/* Bottom Floating Action Bar */}
        <div className="sticky bottom-6 z-20 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
              style={{ backgroundColor: getTemplateConfig(selectedTemplateId).accentColorHex }}
            />
            <div className="text-xs text-slate-600 hidden sm:flex items-center gap-2">
              <span className="font-semibold text-slate-900 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100">
                {getLayoutConfig(selectedLayoutId).name}
              </span>
              <span className="text-slate-400">•</span>
              <span>
                Style: <strong className="text-slate-900">{getTemplateConfig(selectedTemplateId).name}</strong>{' '}
                <span className="text-slate-400">({getTemplateConfig(selectedTemplateId).primaryFont})</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Preview CV Layout
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={statusStep === 'uploading_image' || statusStep === 'generating_doc'}
              id="generate-google-doc-bottom-btn"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-60"
            >
              <FileText className="w-4 h-4" />
              <span>
                {statusStep === 'uploading_image' || statusStep === 'generating_doc'
                  ? 'Generating Document...'
                  : 'Save to Google Doc'}
              </span>
            </button>
          </div>
        </div>
      </main>

      {/* CV Preview Modal */}
      <CVPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        cvData={cvData}
        selectedTemplateId={selectedTemplateId}
        onSelectTemplate={(newId) => {
          setSelectedTemplateId(newId);
          setCvData((prev) => ({ ...prev, templateId: newId }));
        }}
        selectedLayoutId={selectedLayoutId}
        onSelectLayout={(newLayoutId) => {
          setSelectedLayoutId(newLayoutId);
          setCvData((prev) => ({ ...prev, layoutId: newLayoutId }));
        }}
        pageCountMode={cvData.pageCountMode || 'auto'}
        onSelectPageCountMode={(mode) => {
          setCvData((prev) => ({ ...prev, pageCountMode: mode }));
        }}
        onGenerate={handleGenerate}
      />

      {/* Generation & Success Modal */}
      <GenerationModal
        isOpen={isGenModalOpen}
        onClose={() => setIsGenModalOpen(false)}
        statusStep={statusStep}
        result={genResult}
        errorMessage={errorMessage}
        onRetry={handleGenerate}
      />
    </div>
  );
}
