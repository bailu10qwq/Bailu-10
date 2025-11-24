import React, { useState } from 'react';
import { Header } from './components/Header';
import { Button } from './components/Button';
import { AppState, ColoringPage } from './types';
import { generateSceneDescriptions, generateColoringPageImage } from './services/geminiService';
import { generatePDF } from './services/pdfGenerator';

// Icons
const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2">
    <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5zM6.967 13.322l-2.896 5.792 5.792-2.896a.75.75 0 011.075 1.075l-2.896 5.792 5.792-2.896a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846a.75.75 0 011.442 0z" clipRule="evenodd" />
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

export default function App() {
  const [state, setState] = useState<AppState>({
    childName: '',
    theme: '',
    isGenerating: false,
    pages: [],
    currentStep: 0,
  });

  const handleGenerate = async () => {
    if (!state.childName.trim() || !state.theme.trim()) return;

    setState(prev => ({ ...prev, isGenerating: true, currentStep: 1, error: undefined, pages: [] }));

    try {
      // Step 1: Generate Prompts
      const prompts = await generateSceneDescriptions(state.theme);
      
      const initialPages: ColoringPage[] = prompts.map((p, i) => ({
        id: i.toString(),
        prompt: p,
        imageUrl: '',
        status: 'pending'
      }));

      setState(prev => ({ ...prev, pages: initialPages, currentStep: 2 }));

      // Step 2: Generate Images one by one (or parallel, but let's not hit rate limits too hard)
      // Parallel limited to 2 usually safe, but sequential provides better feedback UI here
      const updatedPages = [...initialPages];
      
      for (let i = 0; i < updatedPages.length; i++) {
        // Update status to generating
        updatedPages[i] = { ...updatedPages[i], status: 'generating' };
        setState(prev => ({ ...prev, pages: [...updatedPages] }));

        try {
          // No size parameter needed for simpler generation
          const imageBase64 = await generateColoringPageImage(updatedPages[i].prompt);
          updatedPages[i] = { ...updatedPages[i], imageUrl: imageBase64, status: 'completed' };
        } catch (e) {
          console.error(`Failed to generate page ${i}`, e);
          updatedPages[i] = { ...updatedPages[i], status: 'error' };
        }
        
        setState(prev => ({ ...prev, pages: [...updatedPages] }));
      }

      setState(prev => ({ ...prev, isGenerating: false, currentStep: 3 }));

    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isGenerating: false, 
        error: err.message || "An unexpected error occurred." 
      }));
    }
  };

  const handleDownloadPDF = () => {
    const completedImages = state.pages
      .filter(p => p.status === 'completed')
      .map(p => p.imageUrl);
      
    if (completedImages.length === 0) return;
    
    generatePDF(state.childName, state.theme, completedImages);
  };

  return (
    <div className="min-h-screen pb-20">
      <Header />
      
      <main className="max-w-5xl mx-auto px-4">
        
        {/* Input Form */}
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10 mb-10 border border-indigo-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Child's Name</label>
              <input
                type="text"
                value={state.childName}
                onChange={(e) => setState(prev => ({ ...prev, childName: e.target.value }))}
                placeholder="e.g. Timmy"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                disabled={state.isGenerating}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Theme</label>
              <input
                type="text"
                value={state.theme}
                onChange={(e) => setState(prev => ({ ...prev, theme: e.target.value }))}
                placeholder="e.g. Space Dinosaurs"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                disabled={state.isGenerating}
              />
            </div>
          </div>

          <div className="flex justify-center">
            <Button 
              onClick={handleGenerate} 
              isLoading={state.isGenerating}
              disabled={!state.childName || !state.theme}
              className="w-full md:w-auto min-w-[200px]"
            >
              <SparklesIcon />
              Generate Coloring Book
            </Button>
          </div>

          {state.error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl text-center">
              {state.error}
            </div>
          )}
        </div>

        {/* Progress / Results Area */}
        {(state.currentStep > 0 || state.pages.length > 0) && (
          <div className="space-y-8">
            
            <div className="flex items-center justify-between">
               <h2 className="text-2xl font-comic font-bold text-gray-800">
                 {state.currentStep < 3 ? 'Creating Magic...' : 'Your Coloring Book'}
               </h2>
               {state.currentStep === 3 && (
                 <Button onClick={handleDownloadPDF} variant="secondary">
                   <DownloadIcon />
                   Download PDF
                 </Button>
               )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {state.pages.map((page, idx) => (
                <div key={idx} className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 group hover:shadow-lg transition-shadow">
                  <div className="aspect-[3/4] relative bg-gray-50 flex items-center justify-center">
                    {page.status === 'completed' ? (
                      <img 
                        src={page.imageUrl} 
                        alt={`Page ${idx + 1}`} 
                        className="w-full h-full object-contain p-4"
                      />
                    ) : page.status === 'error' ? (
                      <div className="text-center p-4">
                        <span className="text-2xl block mb-2">⚠️</span>
                        <p className="text-sm text-gray-500">Failed to generate</p>
                      </div>
                    ) : (
                      <div className="text-center p-6">
                        {page.status === 'generating' ? (
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                        ) : (
                          <div className="h-8 w-8 rounded-full border-2 border-gray-200 mx-auto mb-3"></div>
                        )}
                        <p className="text-sm text-gray-400 font-medium">
                          {page.status === 'generating' ? 'Drawing...' : 'Waiting...'}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t border-gray-50">
                    <p className="text-xs text-gray-500 line-clamp-2" title={page.prompt}>
                      {page.prompt}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
