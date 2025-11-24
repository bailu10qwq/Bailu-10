export interface ColoringPage {
  id: string;
  prompt: string;
  imageUrl: string; // Base64 data URI
  status: 'pending' | 'generating' | 'completed' | 'error';
}

export interface AppState {
  childName: string;
  theme: string;
  isGenerating: boolean;
  pages: ColoringPage[];
  currentStep: number; // 0: Input, 1: Generating prompts, 2: Generating images, 3: Done
  error?: string;
}
