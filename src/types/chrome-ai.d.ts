// Chrome Built-in AI API TypeScript declarations
// Based on: https://developer.chrome.com/docs/ai/built-in?hl=tr

declare namespace chrome {
  namespace ai {
    // Writer API - Yazma yardımı
    interface WriterRequest {
      prompt: string;
      context?: string;
    }

    interface WriterResponse {
      text: string;
    }

    function writer(request: WriterRequest): Promise<WriterResponse>;

    // Rewriter API - Yeniden ifade etme
    interface RewriterRequest {
      text: string;
      style?: string;
      tone?: string;
    }

    interface RewriterResponse {
      text: string;
    }

    function rewriter(request: RewriterRequest): Promise<RewriterResponse>;

    // Proofreader API - Dil bilgisi düzeltme
    interface ProofreaderRequest {
      text: string;
      language?: string;
    }

    interface ProofreaderResponse {
      text: string;
      corrections?: Array<{
        original: string;
        corrected: string;
        explanation: string;
      }>;
    }

    function proofreader(request: ProofreaderRequest): Promise<ProofreaderResponse>;

    // Translator API - Çeviri
    interface TranslatorRequest {
      text: string;
      targetLanguage: string;
      sourceLanguage?: string;
    }

    interface TranslatorResponse {
      text: string;
      detectedLanguage?: string;
    }

    function translator(request: TranslatorRequest): Promise<TranslatorResponse>;

    // Language Detector API - Dil algılama
    interface LanguageDetectorRequest {
      text: string;
    }

    interface LanguageDetectorResponse {
      language: string;
      confidence: number;
    }

    function languageDetector(request: LanguageDetectorRequest): Promise<LanguageDetectorResponse>;

    // Summarizer API - Özetleme
    interface SummarizerRequest {
      text: string;
      maxLength?: number;
      style?: 'plain' | 'bullets' | 'examples';
    }

    interface SummarizerResponse {
      text: string;
    }

    function summarizer(request: SummarizerRequest): Promise<SummarizerResponse>;

    // Prompt API - Genel AI istemleri
    interface PromptRequest {
      prompt: string;
      context?: string;
      maxTokens?: number;
      temperature?: number;
    }

    interface PromptResponse {
      text: string;
    }

    function prompt(request: PromptRequest): Promise<PromptResponse>;
  }
}

// External AI API interfaces
interface ExternalAIProvider {
  generateQuizQuestions(content: string, topic: string, difficulty: string): Promise<QuizQuestion[]>;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
}
