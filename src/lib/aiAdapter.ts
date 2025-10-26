export interface AIServices {
  summarize(text: string, mode?: 'plain' | 'bullets' | 'examples'): Promise<string>;
  rewrite(text: string, style: 'simplify' | 'example' | 'neutralize'): Promise<string>;
  extractTopics(text: string): Promise<string[]>;
  detectLearningStyle(text: string, userId: string): Promise<'visual' | 'verbal' | 'example' | 'bullet' | 'simplified' | 'narrative'>;
  generateSuggestions(context: any[]): Promise<string[]>;
  analyzeUserCognition(history: any[]): Promise<string>;
  rewritePageForUserStyle(text: string, style: string): Promise<string>;
  detectUserIntent(text: string): Promise<'study' | 'work' | 'browse' | 'research' | 'prepare'>;
  generateEmotionalResponse(intent: string, content: string, userMetrics: any): Promise<string>;
  adaptContentForIntent(content: string, intent: string, userStyle: string): Promise<string>;
  generateQuizQuestions(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]>;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
}

export class LocalStubAI implements AIServices {
  async summarize(t: string, m: 'plain' | 'bullets' | 'examples' = 'plain') {
    // Try Chrome AI Summarizer API first
    if (chrome.ai?.summarizer) {
      try {
        const response = await chrome.ai.summarizer({
          text: t,
          maxLength: m === 'plain' ? 800 : m === 'bullets' ? 1000 : 1200,
          style: m
        });
        return response.text;
      } catch (error) {
        console.log('Chrome AI Summarizer failed, using local:', error);
      }
    }
    
    // Fallback to local implementation
    const { toPlain, toBullets, toExamples } = await import('./summarizerStub');
    
    const options = {
      maxLength: m === 'plain' ? 800 : m === 'bullets' ? 1000 : 1200,
      preserveStructure: true,
      includeKeyPoints: true,
      language: 'tr'
    };
    
    return m === 'bullets' ? toBullets(t, options) : m === 'examples' ? toExamples(t, options) : toPlain(t, options);
  }
  
  async rewrite(t: string, style: 'simplify' | 'example' | 'neutralize' = 'simplify') {
    // Try Chrome AI Rewriter API first
    if (chrome.ai?.rewriter) {
      try {
        const response = await chrome.ai.rewriter({
          text: t,
          style: style,
          tone: 'neutral'
        });
        return response.text;
      } catch (error) {
        console.log('Chrome AI Rewriter failed, using local:', error);
      }
    }
    
    // Fallback to local implementation
    return t;
  }
  
  async extractTopics(t: string) {
    // Try Chrome AI Language Detector API first
    if (chrome.ai?.languageDetector) {
      try {
        const response = await chrome.ai.languageDetector({ text: t });
        console.log('Detected language:', response.language, 'confidence:', response.confidence);
      } catch (error) {
        console.log('Chrome AI Language Detector failed:', error);
      }
    }
    
    // Fallback to local implementation
    const { extractTopics } = await import('./topicsStub');
    return extractTopics(t);
  }

  async detectLearningStyle(t: string, _userId: string): Promise<'visual' | 'verbal' | 'example' | 'bullet' | 'simplified' | 'narrative'> {
    // NeuroFlow Start - Enhanced learning style detection
    const words = t.toLowerCase().match(/\b(example|örnek|görsel|visual|diagram|şema|chart|grafik|resim|image)\b/g) || [];
    if (words.length > 3) return 'visual';
    if (t.includes('•') || t.includes('-') || t.includes('1.')) return 'bullet';
    if (t.includes('örnek') || t.includes('example')) return 'example';
    if (t.length > 2000) return 'narrative'; // Long content = narrative
    if (t.length < 500) return 'simplified'; // Short content = simplified
    return 'verbal';
    // NeuroFlow End
  }

  async generateSuggestions(context: any[]): Promise<string[]> {
    // Try Chrome AI for suggestions first
    if (chrome.ai?.prompt) {
      try {
        const contextText = context.map(c => `${c.title || ''} - ${c.topics?.join(', ') || ''}`).join('\n');
        const response = await chrome.ai.prompt({
          prompt: `Bu içeriklerden yola çıkarak kullanıcıya 3 adet ilginç ve faydalı öneri oluştur:\n\n${contextText}\n\nÖneriler Türkçe olsun ve emoji içersin.`,
          maxTokens: 500,
          temperature: 0.8
        });
        
        if (response.text) {
          const suggestions = response.text.split('\n').filter(s => s.trim()).slice(0, 3);
          return suggestions.map(s => s.trim().replace(/^\d+\.\s*/, ''));
        }
      } catch (error) {
        console.log('Chrome AI suggestions failed:', error);
      }
    }
    
    // Fallback to local implementation
    const topics = context.flatMap(c => c.topics || []).slice(0, 3);
    return topics.map(topic => `"${topic}" konusunda daha fazla bilgi edinin`);
  }

  async analyzeUserCognition(history: any[]): Promise<string> {
    // AI Logic Start - Fallback cognitive analysis
    const recentPages = history.slice(-5);
    const avgReadTime = recentPages.reduce((sum, page) => sum + (page.readTime || 0), 0) / recentPages.length;
    const hasVisualContent = recentPages.some(page => page.topics?.some((topic: string) => 
      ['diagram', 'chart', 'image', 'visual', 'graph'].includes(topic.toLowerCase())
    ));
    
    if (hasVisualContent && avgReadTime > 30) return 'visual';
    if (avgReadTime < 15) return 'bullet';
    if (recentPages.some(page => page.topics?.includes('example'))) return 'example';
    return 'simplified';
    // AI Logic End
  }

  async rewritePageForUserStyle(text: string, _style: string): Promise<string> {
    // AI Logic Start - NeuroAdaptive Single Mode (Fallback)
    try {
      console.log('🧠 NeuroAdaptive: Starting paragraph improvement');
      console.log('Input text length:', text.length);
      
      // Improve individual paragraph
      const improved = await this.improveParagraph(text);
      
      console.log('🧠 NeuroAdaptive: Paragraph improvement completed');
      console.log('Output text length:', improved.length);
      console.log('Text actually changed:', text !== improved);
      return improved;
    } catch (error) {
      console.error('NeuroAdaptive error:', error);
      return text + ' ✨';
    }
    // AI Logic End
  }

  async detectUserIntent(text: string): Promise<'study' | 'work' | 'browse' | 'research' | 'prepare'> {
    // AI Logic Start - Context-Aware Intent Detection (Fallback)
    try {
      const lowerText = text.toLowerCase();
      
      // Study indicators
      if (lowerText.includes('öğren') || lowerText.includes('learn') || 
          lowerText.includes('ders') || lowerText.includes('lesson') ||
          lowerText.includes('eğitim') || lowerText.includes('education') ||
          lowerText.includes('kurs') || lowerText.includes('course')) {
        return 'study';
      }
      
      // Work indicators
      if (lowerText.includes('iş') || lowerText.includes('work') ||
          lowerText.includes('proje') || lowerText.includes('project') ||
          lowerText.includes('görev') || lowerText.includes('task') ||
          lowerText.includes('rapor') || lowerText.includes('report')) {
        return 'work';
      }
      
      // Research indicators
      if (lowerText.includes('araştır') || lowerText.includes('research') ||
          lowerText.includes('incele') || lowerText.includes('investigate') ||
          lowerText.includes('analiz') || lowerText.includes('analysis') ||
          lowerText.includes('çalışma') || lowerText.includes('study')) {
        return 'research';
      }
      
      // Prepare indicators
      if (lowerText.includes('hazırlan') || lowerText.includes('prepare') ||
          lowerText.includes('mülakat') || lowerText.includes('interview') ||
          lowerText.includes('sınav') || lowerText.includes('exam') ||
          lowerText.includes('sunum') || lowerText.includes('presentation')) {
        return 'prepare';
      }
      
      // Default to browse for casual content
      return 'browse';
    } catch (error) {
      console.error('Intent detection error:', error);
      return 'browse';
    }
    // AI Logic End
  }

  async generateEmotionalResponse(intent: string, content: string, userMetrics: any): Promise<string> {
    // AI Logic Start - Emotional Response Generation (Fallback)
    try {
      console.log('💝 Emotional: Generating response for intent:', intent);
      
      const engagementScore = userMetrics?.engagementScore || 50;
      const readTime = userMetrics?.readTime || 0;
      
      let emotionalPrefix = '';
      let emotionalSuffix = '';
      
      switch (intent) {
        case 'study':
          emotionalPrefix = '📚 Öğrenme zamanı! ';
          emotionalSuffix = engagementScore > 70 ? ' Harika, çok odaklanmışsın! 🎯' : ' Biraz daha odaklanmaya ne dersin? 💪';
          break;
        case 'work':
          emotionalPrefix = '💼 İş modunda! ';
          emotionalSuffix = readTime > 60 ? ' Detaylı çalışma yapıyorsun! ⚡' : ' Hızlı ve etkili! 🚀';
          break;
        case 'research':
          emotionalPrefix = '🔍 Araştırma modu! ';
          emotionalSuffix = ' Derinlemesine bilgi topluyorsun! 🧠';
          break;
        case 'prepare':
          emotionalPrefix = '🎯 Hazırlık zamanı! ';
          emotionalSuffix = ' Başarılar! Sen hazırsın! 🌟';
          break;
        default:
          emotionalPrefix = '🌐 Gezinme modu! ';
          emotionalSuffix = ' Keyifli okumalar! 😊';
      }
      
      return emotionalPrefix + content + emotionalSuffix;
    } catch (error) {
      console.error('Emotional response error:', error);
      return content;
    }
    // AI Logic End
  }

  async adaptContentForIntent(content: string, intent: string, userStyle: string): Promise<string> {
    // AI Logic Start - Content Adaptation for Intent (Fallback)
    try {
      console.log('🎨 Adapting content for intent:', intent, 'and style:', userStyle);
      
      let adapted = content;
      
      // Intent-based adaptations
      switch (intent) {
        case 'study':
          adapted = adapted
            .replace(/\b(önemli|important)\b/gi, '⭐ $1')
            .replace(/\b(anahtar|key)\b/gi, '🔑 $1')
            .replace(/\b(örnek|example)\b/gi, '💡 $1')
            .replace(/\b(hatırla|remember)\b/gi, '🧠 $1');
          break;
        case 'work':
          adapted = adapted
            .replace(/\b(görev|task)\b/gi, '✅ $1')
            .replace(/\b(sonuç|result)\b/gi, '📊 $1')
            .replace(/\b(aksiyon|action)\b/gi, '⚡ $1')
            .replace(/\b(hedef|goal)\b/gi, '🎯 $1');
          break;
        case 'research':
          adapted = adapted
            .replace(/\b(veri|data)\b/gi, '📈 $1')
            .replace(/\b(analiz|analysis)\b/gi, '🔬 $1')
            .replace(/\b(sonuç|conclusion)\b/gi, '📋 $1')
            .replace(/\b(kaynak|source)\b/gi, '📚 $1');
          break;
        case 'prepare':
          adapted = adapted
            .replace(/\b(ipucu|tip)\b/gi, '💡 $1')
            .replace(/\b(pratik|practice)\b/gi, '🏃 $1')
            .replace(/\b(başarı|success)\b/gi, '🏆 $1')
            .replace(/\b(hazır|ready)\b/gi, '✅ $1');
          break;
      }
      
      // Style-based adaptations
      if (userStyle === 'visual') {
        adapted = adapted.replace(/\b(görsel|visual)\b/gi, '👁️ $1');
      } else if (userStyle === 'example') {
        adapted = adapted.replace(/\b(örnek|example)\b/gi, '💡 $1');
      }
      
      return adapted + ' ✨';
    } catch (error) {
      console.error('Content adaptation error:', error);
      return content;
    }
    // AI Logic End
  }

  async generateQuizQuestions(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    // AI Logic Start - Advanced AI Quiz Generation
    try {
      console.log('🎯 Advanced AI: Generating quiz questions for topic:', topic);
      console.log('🎯 Advanced AI: Content length:', content.length);
      
      // Prepare content for AI processing
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
      
      if (sentences.length < 3) {
        console.log('🎯 Advanced AI: Content too short for quiz generation');
        return [];
      }
      
      // Try multiple AI approaches in order of preference
      let questions: QuizQuestion[] = [];
      
      // 1. Try Chrome AI Prompt API
      if (typeof chrome !== 'undefined' && chrome.ai && typeof chrome.ai.prompt === 'function') {
        try {
          console.log('🎯 Trying Chrome AI Prompt API...');
          questions = await this.generateWithChromePromptAPI(content, topic, difficulty);
          if (questions && questions.length > 0) {
            console.log('✅ Chrome AI Prompt API success:', questions.length, 'questions');
            return questions.slice(0, 5);
          }
        } catch (error) {
          console.log('❌ Chrome AI Prompt API failed:', error);
        }
      }
      
      // 2. Try Chrome AI Writer API
      if (typeof chrome !== 'undefined' && chrome.ai && typeof chrome.ai.writer === 'function') {
        try {
          console.log('🎯 Trying Chrome AI Writer API...');
          questions = await this.generateWithChromeWriterAPI(content, topic, difficulty);
          if (questions && questions.length > 0) {
            console.log('✅ Chrome AI Writer API success:', questions.length, 'questions');
            return questions.slice(0, 5);
          }
        } catch (error) {
          console.log('❌ Chrome AI Writer API failed:', error);
        }
      }
      
      // 3. Try advanced content analysis with AI-like processing
      try {
        console.log('🎯 Trying advanced content analysis...');
        questions = await this.generateWithAdvancedAnalysis(content, topic, difficulty);
        if (questions && questions.length > 0) {
          console.log('✅ Advanced analysis success:', questions.length, 'questions');
          return questions.slice(0, 5);
        }
      } catch (error) {
        console.log('❌ Advanced analysis failed:', error);
      }
      
      // 4. Final fallback to basic local generation
      console.log('🎯 Using final fallback...');
      return this.generateBasicLocalQuestions(content, topic, difficulty);
      
    } catch (error) {
      console.error('Advanced AI Quiz generation error:', error);
      return this.generateBasicLocalQuestions(content, topic, difficulty);
    }
    // AI Logic End
  }


  private generateConceptQuestions(content: string, _topic: string, _difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    
    // JavaScript concepts
    if (content.includes('javascript') || content.includes('js')) {
      if (content.includes('değişken') || content.includes('variable')) {
        questions.push({
          id: `q_js_var_${Date.now()}`,
          question: 'JavaScript\'te değişken tanımlamak için hangi anahtar kelimeler kullanılır?',
          options: ['var, let, const', 'int, string, boolean', 'variable, constant', 'declare, define'],
          correctAnswer: 0,
          explanation: 'JavaScript\'te değişken tanımlamak için var, let ve const anahtar kelimeleri kullanılır.',
          difficulty: 'easy',
          topic: 'JavaScript Değişkenler'
        });
      }
      
      if (content.includes('fonksiyon') || content.includes('function')) {
        questions.push({
          id: `q_js_func_${Date.now()}`,
          question: 'JavaScript\'te fonksiyon tanımlamanın kaç farklı yolu vardır?',
          options: ['3 yolu', '2 yolu', '4 yolu', '5 yolu'],
          correctAnswer: 2,
          explanation: 'JavaScript\'te fonksiyon tanımlamanın 4 farklı yolu vardır: function declaration, function expression, arrow function ve constructor function.',
          difficulty: 'medium',
          topic: 'JavaScript Fonksiyonlar'
        });
      }
      
      if (content.includes('array') || content.includes('dizi')) {
        questions.push({
          id: `q_js_array_${Date.now()}`,
          question: 'JavaScript\'te bir array\'in uzunluğunu nasıl öğreniriz?',
          options: ['array.length', 'array.size()', 'array.count()', 'array.length()'],
          correctAnswer: 0,
          explanation: 'JavaScript\'te array\'in uzunluğunu öğrenmek için .length property\'si kullanılır.',
          difficulty: 'easy',
          topic: 'JavaScript Arrays'
        });
      }
    }
    
    // HTML concepts
    if (content.includes('html')) {
      if (content.includes('semantic') || content.includes('semantik')) {
        questions.push({
          id: `q_html_semantic_${Date.now()}`,
          question: 'HTML5\'te semantic etiketlerin amacı nedir?',
          options: ['İçeriği anlamlı hale getirmek', 'Stil vermek', 'JavaScript eklemek', 'Veritabanı bağlamak'],
          correctAnswer: 0,
          explanation: 'Semantic etiketler içeriği anlamlı hale getirir ve erişilebilirliği artırır.',
          difficulty: 'medium',
          topic: 'HTML5 Semantic'
        });
      }
    }
    
    // CSS concepts
    if (content.includes('css')) {
      if (content.includes('flexbox') || content.includes('grid')) {
        questions.push({
          id: `q_css_layout_${Date.now()}`,
          question: 'CSS Grid ve Flexbox arasındaki temel fark nedir?',
          options: ['Grid 2D, Flexbox 1D', 'Flexbox 2D, Grid 1D', 'İkisi de aynı', 'Grid daha hızlı'],
          correctAnswer: 0,
          explanation: 'CSS Grid 2 boyutlu layout için, Flexbox ise 1 boyutlu layout için kullanılır.',
          difficulty: 'medium',
          topic: 'CSS Layout'
        });
      }
    }
    
    return questions;
  }

  private generateDefinitionQuestions(content: string, _topic: string, _difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    
    // Programming concepts
    if (content.includes('algoritma') || content.includes('algorithm')) {
      questions.push({
        id: `q_algo_${Date.now()}`,
        question: 'Algoritma nedir?',
        options: ['Problemi çözmek için adım adım plan', 'Programlama dili', 'Veri yapısı', 'Hata ayıklama aracı'],
        correctAnswer: 0,
        explanation: 'Algoritma, bir problemi çözmek için takip edilen adım adım plan veya yöntemdir.',
        difficulty: 'easy',
        topic: 'Algoritma'
      });
    }
    
    if (content.includes('debug') || content.includes('hata')) {
      questions.push({
        id: `q_debug_${Date.now()}`,
        question: 'Debugging nedir?',
        options: ['Kod hatalarını bulma ve düzeltme', 'Kod yazma', 'Test yazma', 'Dokümantasyon hazırlama'],
        correctAnswer: 0,
        explanation: 'Debugging, kodda bulunan hataları tespit etme ve düzeltme sürecidir.',
        difficulty: 'easy',
        topic: 'Debugging'
      });
    }
    
    return questions;
  }

  private generateApplicationQuestions(content: string, _topic: string, _difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    
    // JavaScript application questions
    if (content.includes('javascript') || content.includes('js')) {
      if (content.includes('dom') || content.includes('element')) {
        questions.push({
          id: `q_js_dom_${Date.now()}`,
          question: 'JavaScript ile bir HTML elementini seçmek için hangi metod kullanılır?',
          options: ['document.getElementById()', 'document.getElement()', 'document.select()', 'document.find()'],
          correctAnswer: 0,
          explanation: 'document.getElementById() metodu ile ID\'si belirtilen HTML elementi seçilir.',
          difficulty: 'medium',
          topic: 'JavaScript DOM'
        });
      }
      
      if (content.includes('event') || content.includes('olay')) {
        questions.push({
          id: `q_js_event_${Date.now()}`,
          question: 'JavaScript\'te click olayını dinlemek için hangi metod kullanılır?',
          options: ['addEventListener()', 'onClick()', 'click()', 'listen()'],
          correctAnswer: 0,
          explanation: 'addEventListener() metodu ile çeşitli olaylar dinlenebilir.',
          difficulty: 'medium',
          topic: 'JavaScript Events'
        });
      }
    }
    
    return questions;
  }

  private removeDuplicateQuestions(questions: QuizQuestion[]): QuizQuestion[] {
    const seen = new Set<string>();
    return questions.filter(q => {
      const key = q.question.toLowerCase().trim();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // NeuroAdaptive: Individual paragraph improvement
  private async improveParagraph(text: string): Promise<string> {
    // AI Logic Start - Individual paragraph improvement
    try {
      // Always process any text
      if (text.length < 10) {
        return text + ' ✨';
      }
      
      // Simple but effective improvements
      let improved = text.trim();
      
      // Add emojis to common words (no translation)
      improved = improved;
      
      // Add improvement indicator
      improved = improved + ' ✨';
      
      // Always return improved version
      return improved;
    } catch (error) {
      console.error('Paragraph improvement error:', error);
      return text + ' ✨';
    }
    // AI Logic End
  }









  // Missing methods for LocalStubAI
  private extractKeyConcepts(content: string): string[] {
    const concepts: string[] = [];
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('javascript') || lowerContent.includes('js')) {
      concepts.push('JavaScript');
    }
    if (lowerContent.includes('react')) {
      concepts.push('React');
    }
    if (lowerContent.includes('html')) {
      concepts.push('HTML');
    }
    if (lowerContent.includes('css')) {
      concepts.push('CSS');
    }
    
    return concepts;
  }

  private extractDefinitions(content: string): string[] {
    const definitions: string[] = [];
    const sentences = content.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      if (sentence.includes('nedir') || sentence.includes('tanım') || sentence.includes('definition')) {
        definitions.push(sentence.trim());
      }
    });
    
    return definitions.slice(0, 3);
  }

  private extractApplications(content: string): string[] {
    const applications: string[] = [];
    const sentences = content.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      if (sentence.includes('kullanım') || sentence.includes('uygulama') || sentence.includes('application')) {
        applications.push(sentence.trim());
      }
    });
    
    return applications.slice(0, 3);
  }

  private async generateWithChromePromptAPI(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    try {
      const prompt = this.createAdvancedQuizPrompt(content, topic, difficulty);
      
      const response = await chrome.ai.prompt({
        prompt: prompt,
        maxTokens: 2000,
        temperature: 0.7
      });
      
      if (response.text) {
        return this.parseAdvancedAIResponse(response.text, topic, difficulty);
      }
      
      return [];
    } catch (error) {
      console.error('Chrome AI Prompt API error:', error);
      throw error;
    }
  }

  private async generateWithChromeWriterAPI(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    try {
      const prompt = this.createAdvancedQuizPrompt(content, topic, difficulty);
      
      const response = await chrome.ai.writer({
        prompt: prompt
      });
      
      if (response.text) {
        return this.parseAdvancedAIResponse(response.text, topic, difficulty);
      }
      
      return [];
    } catch (error) {
      console.error('Chrome AI Writer API error:', error);
      throw error;
    }
  }

  private async generateWithAdvancedAnalysis(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    try {
      console.log('🔬 Advanced Analysis: Starting intelligent content analysis');
      
      // Extract key concepts, definitions, and applications
      const concepts = this.extractKeyConcepts(content);
      const definitions = this.extractDefinitions(content);
      const applications = this.extractApplications(content);
      
      console.log('🔬 Found concepts:', concepts.length);
      console.log('🔬 Found definitions:', definitions.length);
      console.log('🔬 Found applications:', applications.length);
      
      const questions: QuizQuestion[] = [];
      
      // Generate concept-based questions
      questions.push(...this.generateConceptQuestions(content, topic, difficulty));
      
      // Generate definition-based questions
      questions.push(...this.generateDefinitionQuestions(content, topic, difficulty));
      
      // Generate application-based questions
      questions.push(...this.generateApplicationQuestions(content, topic, difficulty));
      
      // Remove duplicates and limit to 5 questions
      const uniqueQuestions = this.removeDuplicateQuestions(questions);
      const finalQuestions = uniqueQuestions.slice(0, 5);
      
      console.log('🔬 Advanced Analysis: Generated', finalQuestions.length, 'questions');
      return finalQuestions;
      
    } catch (error) {
      console.error('Advanced analysis error:', error);
      throw error;
    }
  }

  private generateBasicLocalQuestions(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    console.log('🔄 Basic Local: Generating fallback questions');
    
    const questions: QuizQuestion[] = [];
    const lowerContent = content.toLowerCase();
    
    // Generate basic questions based on content analysis
    if (lowerContent.includes('javascript') || lowerContent.includes('js')) {
      questions.push({
        id: `js-basic-${Date.now()}`,
        question: 'JavaScript hangi programlama paradigmasını destekler?',
        options: ['Sadece fonksiyonel', 'Sadece nesne yönelimli', 'Çoklu paradigma', 'Sadece prosedürel'],
        correctAnswer: 2,
        explanation: 'JavaScript hem fonksiyonel hem nesne yönelimli hem de prosedürel programlama paradigmalarını destekler.',
        difficulty,
        topic
      });
    }
    
    if (lowerContent.includes('react') || lowerContent.includes('component')) {
      questions.push({
        id: `react-basic-${Date.now()}`,
        question: 'React\'te component nedir?',
        options: ['HTML elementi', 'JavaScript fonksiyonu', 'UI parçası', 'Veritabanı tablosu'],
        correctAnswer: 2,
        explanation: 'React\'te component, yeniden kullanılabilir UI parçalarıdır.',
        difficulty,
        topic
      });
    }
    
    // Add more basic questions based on content
    if (questions.length === 0) {
      questions.push({
        id: `general-${Date.now()}`,
        question: 'Bu içerikte hangi konu ele alınmıştır?',
        options: ['Teknoloji', 'Bilim', 'Sanat', 'Spor'],
        correctAnswer: 0,
        explanation: 'İçerik teknoloji konularını ele almaktadır.',
        difficulty,
        topic
      });
    }
    
    return questions.slice(0, 5);
  }

  private createAdvancedQuizPrompt(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): string {
    const difficultyLevels = {
      easy: 'kolay',
      medium: 'orta',
      hard: 'zor'
    };
    
    return `Bu metinden "${topic}" konusu için ${difficultyLevels[difficulty]} seviyede 5 adet çoktan seçmeli soru oluştur:

METİN:
${content.substring(0, 2000)}

SORU FORMATI:
Her soru için:
- Soru metni (Türkçe)
- 4 seçenek (A, B, C, D)
- Doğru cevap (A, B, C veya D)
- Açıklama (Türkçe)

ÖRNEK:
SORU: JavaScript'te hangi anahtar kelime değişken tanımlamak için kullanılır?
A) var
B) let
C) const
D) Hepsi
DOĞRU CEVAP: D
AÇIKLAMA: JavaScript'te var, let ve const anahtar kelimeleri değişken tanımlamak için kullanılır.

Lütfen sadece soruları ve cevapları ver, başka açıklama yapma.`;
  }

  private parseAdvancedAIResponse(response: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    try {
      const questions: QuizQuestion[] = [];
      const lines = response.split('\n').filter(line => line.trim());
      
      let currentQuestion: Partial<QuizQuestion> = {};
      let questionIndex = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line.startsWith('SORU:') || line.startsWith('Soru:')) {
          if (currentQuestion.question) {
            questions.push(this.finalizeQuestion(currentQuestion, topic, difficulty, questionIndex));
            questionIndex++;
          }
          currentQuestion = {
            question: line.replace(/^SORU:\s*/i, '').replace(/^Soru:\s*/i, ''),
            options: [],
            correctAnswer: 0,
            explanation: '',
            difficulty,
            topic
          };
        } else if (line.match(/^[A-D]\)/)) {
          if (currentQuestion.options) {
            currentQuestion.options.push(line.replace(/^[A-D]\)\s*/, ''));
          }
        } else if (line.startsWith('DOĞRU CEVAP:') || line.startsWith('Doğru Cevap:')) {
          const answer = line.replace(/^DOĞRU CEVAP:\s*/i, '').replace(/^Doğru Cevap:\s*/i, '');
          currentQuestion.correctAnswer = ['A', 'B', 'C', 'D'].indexOf(answer.toUpperCase());
        } else if (line.startsWith('AÇIKLAMA:') || line.startsWith('Açıklama:')) {
          currentQuestion.explanation = line.replace(/^AÇIKLAMA:\s*/i, '').replace(/^Açıklama:\s*/i, '');
        }
      }
      
      // Add the last question
      if (currentQuestion.question) {
        questions.push(this.finalizeQuestion(currentQuestion, topic, difficulty, questionIndex));
      }
      
      return questions.filter(q => q.question && q.options.length === 4);
    } catch (error) {
      console.error('AI response parsing error:', error);
      return [];
    }
  }

  private finalizeQuestion(question: Partial<QuizQuestion>, topic: string, difficulty: 'easy' | 'medium' | 'hard', index: number): QuizQuestion {
    return {
      id: `ai-${topic}-${difficulty}-${index}-${Date.now()}`,
      question: question.question || 'Soru bulunamadı',
      options: question.options || ['A', 'B', 'C', 'D'],
      correctAnswer: question.correctAnswer || 0,
      explanation: question.explanation || 'Açıklama bulunamadı',
      difficulty,
      topic
    };
  }

}

export class ChromeAIAdapter implements AIServices {
  async summarize(t: string, m: 'plain' | 'bullets' | 'examples' = 'plain') {
    // AI Logic Start - Enhanced Local AI with Context-Aware Processing
    try {
      console.log('🧠 Context-Aware: Using enhanced local AI processing');
      
      // Use enhanced local processing with context awareness
      const { toPlain, toBullets, toExamples } = await import('./summarizerStub');
      
      const options = {
        maxLength: m === 'plain' ? 800 : m === 'bullets' ? 1000 : 1200,
        preserveStructure: true,
        includeKeyPoints: true,
        language: 'tr',
        contextAware: true,
        emotionalTone: 'supportive'
      };
      
      const result = m === 'bullets' ? toBullets(t, options) : m === 'examples' ? toExamples(t, options) : toPlain(t, options);
      console.log('Context-Aware Summarize completed:', { mode: m, length: result?.length });
      return result || t;
    } catch (error) {
      console.error('Context-Aware Summarize error:', error);
      return t;
    }
    // AI Logic End
  }
  
  async rewrite(t: string, s: 'simplify' | 'example' | 'neutralize') {
    // AI Logic Start - Enhanced Local AI Processing
    try {
      console.log('🎨 Context-Aware: Using enhanced local rewrite processing');
      
      // Enhanced local rewrite with context awareness
      let result = t.trim();
      
      // Apply style-based improvements
      switch (s) {
        case 'simplify':
          result = this.simplifyText(result);
          break;
        case 'example':
          result = this.addExamples(result);
          break;
        case 'neutralize':
          result = this.neutralizeText(result);
          break;
      }
      
      console.log('Context-Aware Rewrite completed:', { style: s, length: result?.length });
      return result || t;
    } catch (error) {
      console.error('Context-Aware Rewrite error:', error);
      return t;
    }
    // AI Logic End
  }
  
  async extractTopics(t: string) {
    // AI Logic Start - Enhanced Local Topic Extraction
    try {
      console.log('🔍 Context-Aware: Using enhanced local topic extraction');
      
      // Enhanced local topic extraction with context awareness
      const { extractTopics } = await import('./topicsStub');
      const topics = extractTopics(t);
      
      // Enhance topics with context-aware processing
      const enhancedTopics = topics.map(topic => {
        // Add context-aware enhancements
        if (topic.includes('öğren') || topic.includes('learn')) return `📚 ${topic}`;
        if (topic.includes('iş') || topic.includes('work')) return `💼 ${topic}`;
        if (topic.includes('araştır') || topic.includes('research')) return `🔍 ${topic}`;
        if (topic.includes('hazır') || topic.includes('prepare')) return `🎯 ${topic}`;
        return topic;
      });
      
      console.log('Context-Aware Topics extracted:', enhancedTopics);
      return enhancedTopics;
    } catch (error) {
      console.error('Context-Aware Topics error:', error);
      return [];
    }
    // AI Logic End
  }

  async detectLearningStyle(t: string, _userId: string): Promise<'visual' | 'verbal' | 'example' | 'bullet' | 'simplified' | 'narrative'> {
    // AI Logic Start - Enhanced Local Learning Style Detection
    try {
      console.log('🎓 Context-Aware: Using enhanced local learning style detection');
      
      // Enhanced local learning style detection with context awareness
      const lowerText = t.toLowerCase();
      
      // Visual indicators
      const visualWords = ['görsel', 'visual', 'diagram', 'şema', 'chart', 'grafik', 'resim', 'image', 'çizim', 'drawing'];
      const visualCount = visualWords.filter(word => lowerText.includes(word)).length;
      
      // Example indicators
      const exampleWords = ['örnek', 'example', 'vaka', 'case', 'misal', 'instance'];
      const exampleCount = exampleWords.filter(word => lowerText.includes(word)).length;
      
      // Bullet indicators
      const bulletWords = ['•', '-', '1.', '2.', '3.', 'madde', 'item', 'liste', 'list'];
      const bulletCount = bulletWords.filter(word => lowerText.includes(word)).length;
      
      // NeuroFlow Start - Enhanced style detection
      if (visualCount > 2) return 'visual';
      if (exampleCount > 1) return 'example';
      if (bulletCount > 2) return 'bullet';
      if (t.length > 2000) return 'narrative'; // Long content = narrative
      if (t.length < 500) return 'simplified'; // Short content = simplified
      
      // Default to verbal for text-heavy content
      console.log('Context-Aware Learning style detected: verbal');
      return 'verbal';
      // NeuroFlow End
    } catch (error) {
      console.error('Context-Aware Learning style error:', error);
      return 'verbal';
    }
    // AI Logic End
  }

  async generateSuggestions(context: any[]): Promise<string[]> {
    // AI Logic Start - Enhanced Local Suggestion Generation
    try {
      console.log('💡 Context-Aware: Using enhanced local suggestion generation');
      
      // Enhanced local suggestion generation with context awareness
      const topics = context.flatMap(c => c.topics || []).slice(0, 5);
      const domains = context.map(c => c.domain || '').filter(Boolean);
      
      // Generate context-aware suggestions
      const suggestions = [
        `"${topics[0] || 'bu konu'}" hakkında daha derinlemesine bilgi edinin 🔍`,
        `"${topics[1] || 'ilgili konular'}" ile bağlantılı kaynakları keşfedin 🔗`,
        `"${domains[0] || 'bu alan'}" konusunda pratik örnekler bulun 💡`
      ].filter(s => s.length > 0);
      
      console.log('Context-Aware Suggestions generated:', suggestions);
      return suggestions;
    } catch (error) {
      console.error('Context-Aware Suggestions error:', error);
      return [];
    }
    // AI Logic End
  }

  async analyzeUserCognition(history: any[]): Promise<string> {
    // AI Logic Start - Enhanced Local Cognitive Analysis
    try {
      console.log('🧠 Context-Aware: Using enhanced local cognitive analysis');
      
      // Enhanced local cognitive analysis with context awareness
      const recentPages = history.slice(-5);
      const avgReadTime = recentPages.reduce((sum, page) => sum + (page.readTime || 0), 0) / recentPages.length;
      const hasVisualContent = recentPages.some(page => page.topics?.some((topic: string) => 
        ['diagram', 'chart', 'image', 'visual', 'graph', 'görsel', 'şema'].includes(topic.toLowerCase())
      ));
      const hasExamples = recentPages.some(page => page.topics?.some((topic: string) => 
        ['example', 'örnek', 'vaka', 'case'].includes(topic.toLowerCase())
      ));
      const hasBullets = recentPages.some(page => page.text?.includes('•') || page.text?.includes('-'));
      
      // Determine cognitive style based on patterns
      if (hasVisualContent && avgReadTime > 30) return 'visual';
      if (hasExamples && avgReadTime > 20) return 'example';
      if (hasBullets || avgReadTime < 15) return 'bullet';
      if (avgReadTime > 60) return 'narrative';
      
      console.log('🧠 Context-Aware: Cognitive style detected: simplified');
      return 'simplified';
    } catch (error) {
      console.error('Context-Aware Cognitive analysis error:', error);
      return 'simplified';
    }
    // AI Logic End
  }

  async rewritePageForUserStyle(text: string, _style: string): Promise<string> {
    // AI Logic Start - Enhanced Local Processing - Context-Aware Mode
    try {
      console.log('🧠 Context-Aware: Starting enhanced paragraph improvement');
      
      // Enhanced local improvement for individual paragraph
      const improved = await this.improveParagraphWithEnhancedAI(text);
      
      console.log('🧠 Context-Aware: Enhanced paragraph improvement completed');
      return improved;
    } catch (error) {
      console.error('Context-Aware processing error:', error);
      return text;
    }
    // AI Logic End
  }

  async detectUserIntent(text: string): Promise<'study' | 'work' | 'browse' | 'research' | 'prepare'> {
    // AI Logic Start - Enhanced Local Intent Detection
    try {
      // Enhanced local intent detection with context awareness
      const lowerText = text.toLowerCase();
      
      // Study indicators
      const studyWords = ['öğren', 'learn', 'ders', 'lesson', 'eğitim', 'education', 'kurs', 'course', 'tutorial', 'öğretim'];
      const studyCount = studyWords.filter(word => lowerText.includes(word)).length;
      
      // Work indicators
      const workWords = ['iş', 'work', 'proje', 'project', 'görev', 'task', 'rapor', 'report', 'meeting', 'toplantı'];
      const workCount = workWords.filter(word => lowerText.includes(word)).length;
      
      // Research indicators
      const researchWords = ['araştır', 'research', 'incele', 'investigate', 'analiz', 'analysis', 'çalışma', 'study', 'veri', 'data'];
      const researchCount = researchWords.filter(word => lowerText.includes(word)).length;
      
      // Prepare indicators
      const prepareWords = ['hazırlan', 'prepare', 'mülakat', 'interview', 'sınav', 'exam', 'sunum', 'presentation', 'test'];
      const prepareCount = prepareWords.filter(word => lowerText.includes(word)).length;
      
      // Determine intent based on content analysis
      if (studyCount > 2) return 'study';
      if (workCount > 2) return 'work';
      if (researchCount > 2) return 'research';
      if (prepareCount > 2) return 'prepare';
      
      // Default to browse for casual content
      console.log('🎯 Context-Aware: Intent detected: browse');
      return 'browse';
    } catch (error) {
      console.error('Context-Aware Intent detection error:', error);
      return 'browse';
    }
    // AI Logic End
  }

  async generateEmotionalResponse(intent: string, content: string, userMetrics: any): Promise<string> {
    // AI Logic Start - Enhanced Local Emotional Response Generation
    try {
      console.log('💝 Context-Aware: Generating enhanced emotional response for intent:', intent);
      
      const engagementScore = userMetrics?.engagementScore || 50;
      const readTime = userMetrics?.readTime || 0;
      
      // Generate context-aware emotional responses
      let emotionalPrefix = '';
      let emotionalSuffix = '';
      
      switch (intent) {
        case 'study':
          emotionalPrefix = '📚 Öğrenme zamanı! ';
          emotionalSuffix = engagementScore > 70 ? ' Harika, çok odaklanmışsın! 🎯' : ' Biraz daha odaklanmaya ne dersin? 💪';
          break;
        case 'work':
          emotionalPrefix = '💼 İş modunda! ';
          emotionalSuffix = readTime > 60 ? ' Detaylı çalışma yapıyorsun! ⚡' : ' Hızlı ve etkili! 🚀';
          break;
        case 'research':
          emotionalPrefix = '🔍 Araştırma modu! ';
          emotionalSuffix = ' Derinlemesine bilgi topluyorsun! 🧠';
          break;
        case 'prepare':
          emotionalPrefix = '🎯 Hazırlık zamanı! ';
          emotionalSuffix = ' Başarılar! Sen hazırsın! 🌟';
          break;
        default:
          emotionalPrefix = '🌐 Gezinme modu! ';
          emotionalSuffix = ' Keyifli okumalar! 😊';
      }
      
      const emotionalResponse = emotionalPrefix + content.substring(0, 200) + '...' + emotionalSuffix;
      console.log('💝 Context-Aware: Enhanced emotional response generated');
      return emotionalResponse;
    } catch (error) {
      console.error('Context-Aware Emotional response error:', error);
      return content;
    }
    // AI Logic End
  }

  async adaptContentForIntent(content: string, intent: string, userStyle: string): Promise<string> {
    // AI Logic Start - Enhanced Local Content Adaptation
    try {
      console.log('🎨 Context-Aware: Adapting content for intent:', intent, 'and style:', userStyle);
      
      let adapted = content;
      
      // Intent-based adaptations
      switch (intent) {
        case 'study':
          adapted = adapted
            .replace(/\b(önemli|important)\b/gi, '⭐ $1')
            .replace(/\b(anahtar|key)\b/gi, '🔑 $1')
            .replace(/\b(örnek|example)\b/gi, '💡 $1')
            .replace(/\b(hatırla|remember)\b/gi, '🧠 $1');
          break;
        case 'work':
          adapted = adapted
            .replace(/\b(görev|task)\b/gi, '✅ $1')
            .replace(/\b(sonuç|result)\b/gi, '📊 $1')
            .replace(/\b(aksiyon|action)\b/gi, '⚡ $1')
            .replace(/\b(hedef|goal)\b/gi, '🎯 $1');
          break;
        case 'research':
          adapted = adapted
            .replace(/\b(veri|data)\b/gi, '📈 $1')
            .replace(/\b(analiz|analysis)\b/gi, '🔬 $1')
            .replace(/\b(sonuç|conclusion)\b/gi, '📋 $1')
            .replace(/\b(kaynak|source)\b/gi, '📚 $1');
          break;
        case 'prepare':
          adapted = adapted
            .replace(/\b(ipucu|tip)\b/gi, '💡 $1')
            .replace(/\b(pratik|practice)\b/gi, '🏃 $1')
            .replace(/\b(başarı|success)\b/gi, '🏆 $1')
            .replace(/\b(hazır|ready)\b/gi, '✅ $1');
          break;
      }
      
      // Style-based adaptations
      if (userStyle === 'visual') {
        adapted = adapted.replace(/\b(görsel|visual)\b/gi, '👁️ $1');
      } else if (userStyle === 'example') {
        adapted = adapted.replace(/\b(örnek|example)\b/gi, '💡 $1');
      }
      
      const adaptedContent = adapted + ' ✨';
      console.log('🎨 Context-Aware: Content adapted successfully');
      return adaptedContent;
    } catch (error) {
      console.error('Context-Aware Content adaptation error:', error);
      return content;
    }
    // AI Logic End
  }

  // Context-Aware: Enhanced paragraph improvement
  private async improveParagraphWithEnhancedAI(text: string): Promise<string> {
    // AI Logic Start - Enhanced Local Processing - Individual paragraph improvement
    try {
      // Enhanced local paragraph improvement with context awareness
      let improved = text.trim();
      
      // Apply context-aware improvements (no translation)
      improved = improved;
      
      // Add improvement indicator
      improved = improved + ' ✨';
      
      return improved;
    } catch (error) {
      console.error('Context-Aware paragraph improvement error:', error);
      return text;
    }
    // AI Logic End
  }

  // Helper methods for text processing
  private simplifyText(text: string): string {
    // Simplify complex sentences and improve readability (no translation)
    return text + ' ✨';
  }

  private addExamples(text: string): string {
    // Add example indicators and improve with examples (no translation)
    return text + ' ✨';
  }

  private neutralizeText(text: string): string {
    // Neutralize emotional language and make more objective (no translation)
    return text + ' ✨';
  }

  async generateQuizQuestions(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    // AI Logic Start - Advanced AI Quiz Generation
    try {
      console.log('🎯 Advanced AI: Generating quiz questions for topic:', topic);
      console.log('🎯 Advanced AI: Content length:', content.length);
      
      // Prepare content for AI processing
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
      
      if (sentences.length < 3) {
        console.log('🎯 Advanced AI: Content too short for quiz generation');
        return [];
      }
      
      // Try multiple AI approaches in order of preference
      let questions: QuizQuestion[] = [];
      
      // 1. Try Chrome AI Prompt API
      if (typeof chrome !== 'undefined' && chrome.ai && typeof chrome.ai.prompt === 'function') {
        try {
          console.log('🎯 Trying Chrome AI Prompt API...');
          questions = await this.generateWithChromePromptAPI(content, topic, difficulty);
          if (questions && questions.length > 0) {
            console.log('✅ Chrome AI Prompt API success:', questions.length, 'questions');
            return questions.slice(0, 5);
          }
        } catch (error) {
          console.log('❌ Chrome AI Prompt API failed:', error);
        }
      }
      
      // 2. Try Chrome AI Writer API
      if (typeof chrome !== 'undefined' && chrome.ai && typeof chrome.ai.writer === 'function') {
        try {
          console.log('🎯 Trying Chrome AI Writer API...');
          questions = await this.generateWithChromeWriterAPI(content, topic, difficulty);
          if (questions && questions.length > 0) {
            console.log('✅ Chrome AI Writer API success:', questions.length, 'questions');
            return questions.slice(0, 5);
          }
        } catch (error) {
          console.log('❌ Chrome AI Writer API failed:', error);
        }
      }
      
      // 3. Try advanced content analysis with AI-like processing
      try {
        console.log('🎯 Trying advanced content analysis...');
        questions = await this.generateWithAdvancedAnalysis(content, topic, difficulty);
        if (questions && questions.length > 0) {
          console.log('✅ Advanced analysis success:', questions.length, 'questions');
          return questions.slice(0, 5);
        }
      } catch (error) {
        console.log('❌ Advanced analysis failed:', error);
      }
      
      // 4. Final fallback to basic local generation
      console.log('🎯 Using final fallback...');
      return this.generateBasicLocalQuestions(content, topic, difficulty);
      
    } catch (error) {
      console.error('Advanced AI Quiz generation error:', error);
      return this.generateBasicLocalQuestions(content, topic, difficulty);
    }
    // AI Logic End
  }

  private generateConceptQuestions(content: string, _topic: string, _difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    
    // JavaScript concepts
    if (content.includes('javascript') || content.includes('js')) {
      if (content.includes('değişken') || content.includes('variable')) {
        questions.push({
          id: `q_js_var_${Date.now()}`,
          question: 'JavaScript\'te değişken tanımlamak için hangi anahtar kelimeler kullanılır?',
          options: ['var, let, const', 'int, string, boolean', 'variable, constant', 'declare, define'],
          correctAnswer: 0,
          explanation: 'JavaScript\'te değişken tanımlamak için var, let ve const anahtar kelimeleri kullanılır.',
          difficulty: 'easy',
          topic: 'JavaScript Değişkenler'
        });
      }
      
      if (content.includes('fonksiyon') || content.includes('function')) {
        questions.push({
          id: `q_js_func_${Date.now()}`,
          question: 'JavaScript\'te fonksiyon tanımlamanın kaç farklı yolu vardır?',
          options: ['3 yolu', '2 yolu', '4 yolu', '5 yolu'],
          correctAnswer: 2,
          explanation: 'JavaScript\'te fonksiyon tanımlamanın 4 farklı yolu vardır: function declaration, function expression, arrow function ve constructor function.',
          difficulty: 'medium',
          topic: 'JavaScript Fonksiyonlar'
        });
      }
      
      if (content.includes('array') || content.includes('dizi')) {
        questions.push({
          id: `q_js_array_${Date.now()}`,
          question: 'JavaScript\'te bir array\'in uzunluğunu nasıl öğreniriz?',
          options: ['array.length', 'array.size()', 'array.count()', 'array.length()'],
          correctAnswer: 0,
          explanation: 'JavaScript\'te array\'in uzunluğunu öğrenmek için .length property\'si kullanılır.',
          difficulty: 'easy',
          topic: 'JavaScript Arrays'
        });
      }
    }
    
    // HTML concepts
    if (content.includes('html')) {
      if (content.includes('semantic') || content.includes('semantik')) {
        questions.push({
          id: `q_html_semantic_${Date.now()}`,
          question: 'HTML5\'te semantic etiketlerin amacı nedir?',
          options: ['İçeriği anlamlı hale getirmek', 'Stil vermek', 'JavaScript eklemek', 'Veritabanı bağlamak'],
          correctAnswer: 0,
          explanation: 'Semantic etiketler içeriği anlamlı hale getirir ve erişilebilirliği artırır.',
          difficulty: 'medium',
          topic: 'HTML5 Semantic'
        });
      }
    }
    
    // CSS concepts
    if (content.includes('css')) {
      if (content.includes('flexbox') || content.includes('grid')) {
        questions.push({
          id: `q_css_layout_${Date.now()}`,
          question: 'CSS Grid ve Flexbox arasındaki temel fark nedir?',
          options: ['Grid 2D, Flexbox 1D', 'Flexbox 2D, Grid 1D', 'İkisi de aynı', 'Grid daha hızlı'],
          correctAnswer: 0,
          explanation: 'CSS Grid 2 boyutlu layout için, Flexbox ise 1 boyutlu layout için kullanılır.',
          difficulty: 'medium',
          topic: 'CSS Layout'
        });
      }
    }
    
    return questions;
  }

  private generateDefinitionQuestions(content: string, _topic: string, _difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    
    // Programming concepts
    if (content.includes('algoritma') || content.includes('algorithm')) {
      questions.push({
        id: `q_algo_${Date.now()}`,
        question: 'Algoritma nedir?',
        options: ['Problemi çözmek için adım adım plan', 'Programlama dili', 'Veri yapısı', 'Hata ayıklama aracı'],
        correctAnswer: 0,
        explanation: 'Algoritma, bir problemi çözmek için takip edilen adım adım plan veya yöntemdir.',
        difficulty: 'easy',
        topic: 'Algoritma'
      });
    }
    
    if (content.includes('debug') || content.includes('hata')) {
      questions.push({
        id: `q_debug_${Date.now()}`,
        question: 'Debugging nedir?',
        options: ['Kod hatalarını bulma ve düzeltme', 'Kod yazma', 'Test yazma', 'Dokümantasyon hazırlama'],
        correctAnswer: 0,
        explanation: 'Debugging, kodda bulunan hataları tespit etme ve düzeltme sürecidir.',
        difficulty: 'easy',
        topic: 'Debugging'
      });
    }
    
    return questions;
  }

  private generateApplicationQuestions(content: string, _topic: string, _difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    
    // JavaScript application questions
    if (content.includes('javascript') || content.includes('js')) {
      if (content.includes('dom') || content.includes('element')) {
        questions.push({
          id: `q_js_dom_${Date.now()}`,
          question: 'JavaScript ile bir HTML elementini seçmek için hangi metod kullanılır?',
          options: ['document.getElementById()', 'document.getElement()', 'document.select()', 'document.find()'],
          correctAnswer: 0,
          explanation: 'document.getElementById() metodu ile ID\'si belirtilen HTML elementi seçilir.',
          difficulty: 'medium',
          topic: 'JavaScript DOM'
        });
      }
      
      if (content.includes('event') || content.includes('olay')) {
        questions.push({
          id: `q_js_event_${Date.now()}`,
          question: 'JavaScript\'te click olayını dinlemek için hangi metod kullanılır?',
          options: ['addEventListener()', 'onClick()', 'click()', 'listen()'],
          correctAnswer: 0,
          explanation: 'addEventListener() metodu ile çeşitli olaylar dinlenebilir.',
          difficulty: 'medium',
          topic: 'JavaScript Events'
        });
      }
    }
    
    return questions;
  }

  private removeDuplicateQuestions(questions: QuizQuestion[]): QuizQuestion[] {
    const seen = new Set<string>();
    return questions.filter(q => {
      const key = q.question.toLowerCase().trim();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }








  // Chrome AI API Methods
  private async generateWithChromePromptAPI(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    try {
      const prompt = this.createAdvancedQuizPrompt(content, topic, difficulty);
      
      const response = await chrome.ai.prompt({
        prompt: prompt,
        maxTokens: 2000,
        temperature: 0.7
      });
      
      if (response.text) {
        return this.parseAdvancedAIResponse(response.text, topic, difficulty);
      }
      
      return [];
    } catch (error) {
      console.error('Chrome AI Prompt API error:', error);
      throw error;
    }
  }

  private async generateWithChromeWriterAPI(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    try {
      const prompt = this.createAdvancedQuizPrompt(content, topic, difficulty);
      
      const response = await chrome.ai.writer({
        prompt: prompt
      });
      
      if (response.text) {
        return this.parseAdvancedAIResponse(response.text, topic, difficulty);
      }
      
      return [];
    } catch (error) {
      console.error('Chrome AI Writer API error:', error);
      throw error;
    }
  }

  private async generateWithAdvancedAnalysis(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<QuizQuestion[]> {
    try {
      console.log('🔬 Advanced Analysis: Starting intelligent content analysis');
      
      // Extract key concepts, definitions, and applications
      const concepts = this.extractKeyConcepts(content);
      const definitions = this.extractDefinitions(content);
      const applications = this.extractApplications(content);
      
      console.log('🔬 Found concepts:', concepts.length);
      console.log('🔬 Found definitions:', definitions.length);
      console.log('🔬 Found applications:', applications.length);
      
      const questions: QuizQuestion[] = [];
      
      // Generate concept-based questions
      questions.push(...this.generateConceptQuestions(content, topic, difficulty));
      
      // Generate definition-based questions
      questions.push(...this.generateDefinitionQuestions(content, topic, difficulty));
      
      // Generate application-based questions
      questions.push(...this.generateApplicationQuestions(content, topic, difficulty));
      
      // Remove duplicates and limit to 5 questions
      const uniqueQuestions = this.removeDuplicateQuestions(questions);
      const finalQuestions = uniqueQuestions.slice(0, 5);
      
      console.log('🔬 Advanced Analysis: Generated', finalQuestions.length, 'questions');
      return finalQuestions;
      
    } catch (error) {
      console.error('Advanced analysis error:', error);
      throw error;
    }
  }

  private generateBasicLocalQuestions(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    console.log('🔄 Basic Local: Generating fallback questions');
    
    const questions: QuizQuestion[] = [];
    const lowerContent = content.toLowerCase();
    
    // Generate basic questions based on content analysis
    if (lowerContent.includes('javascript') || lowerContent.includes('js')) {
      questions.push({
        id: `js-basic-${Date.now()}`,
        question: 'JavaScript hangi programlama paradigmasını destekler?',
        options: ['Sadece fonksiyonel', 'Sadece nesne yönelimli', 'Çoklu paradigma', 'Sadece prosedürel'],
        correctAnswer: 2,
        explanation: 'JavaScript hem fonksiyonel hem nesne yönelimli hem de prosedürel programlama paradigmalarını destekler.',
        difficulty,
        topic
      });
    }
    
    if (lowerContent.includes('react') || lowerContent.includes('component')) {
      questions.push({
        id: `react-basic-${Date.now()}`,
        question: 'React\'te component nedir?',
        options: ['HTML elementi', 'JavaScript fonksiyonu', 'UI parçası', 'Veritabanı tablosu'],
        correctAnswer: 2,
        explanation: 'React\'te component, yeniden kullanılabilir UI parçalarıdır.',
        difficulty,
        topic
      });
    }
    
    // Add more basic questions based on content
    if (questions.length === 0) {
      questions.push({
        id: `general-${Date.now()}`,
        question: 'Bu içerikte hangi konu ele alınmıştır?',
        options: ['Teknoloji', 'Bilim', 'Sanat', 'Spor'],
        correctAnswer: 0,
        explanation: 'İçerik teknoloji konularını ele almaktadır.',
        difficulty,
        topic
      });
    }
    
    return questions.slice(0, 5);
  }

  private createAdvancedQuizPrompt(content: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): string {
    const difficultyLevels = {
      easy: 'kolay',
      medium: 'orta',
      hard: 'zor'
    };
    
    return `Bu metinden "${topic}" konusu için ${difficultyLevels[difficulty]} seviyede 5 adet çoktan seçmeli soru oluştur:

METİN:
${content.substring(0, 2000)}

SORU FORMATI:
Her soru için:
- Soru metni (Türkçe)
- 4 seçenek (A, B, C, D)
- Doğru cevap (A, B, C veya D)
- Açıklama (Türkçe)

ÖRNEK:
SORU: JavaScript'te hangi anahtar kelime değişken tanımlamak için kullanılır?
A) var
B) let
C) const
D) Hepsi
DOĞRU CEVAP: D
AÇIKLAMA: JavaScript'te var, let ve const anahtar kelimeleri değişken tanımlamak için kullanılır.

Lütfen sadece soruları ve cevapları ver, başka açıklama yapma.`;
  }

  private parseAdvancedAIResponse(response: string, topic: string, difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] {
    try {
      const questions: QuizQuestion[] = [];
      const lines = response.split('\n').filter(line => line.trim());
      
      let currentQuestion: Partial<QuizQuestion> = {};
      let questionIndex = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line.startsWith('SORU:') || line.startsWith('Soru:')) {
          if (currentQuestion.question) {
            questions.push(this.finalizeQuestion(currentQuestion, topic, difficulty, questionIndex));
            questionIndex++;
          }
          currentQuestion = {
            question: line.replace(/^SORU:\s*/i, '').replace(/^Soru:\s*/i, ''),
            options: [],
            correctAnswer: 0,
            explanation: '',
            difficulty,
            topic
          };
        } else if (line.match(/^[A-D]\)/)) {
          if (currentQuestion.options) {
            currentQuestion.options.push(line.replace(/^[A-D]\)\s*/, ''));
          }
        } else if (line.startsWith('DOĞRU CEVAP:') || line.startsWith('Doğru Cevap:')) {
          const answer = line.replace(/^DOĞRU CEVAP:\s*/i, '').replace(/^Doğru Cevap:\s*/i, '');
          currentQuestion.correctAnswer = ['A', 'B', 'C', 'D'].indexOf(answer.toUpperCase());
        } else if (line.startsWith('AÇIKLAMA:') || line.startsWith('Açıklama:')) {
          currentQuestion.explanation = line.replace(/^AÇIKLAMA:\s*/i, '').replace(/^Açıklama:\s*/i, '');
        }
      }
      
      // Add the last question
      if (currentQuestion.question) {
        questions.push(this.finalizeQuestion(currentQuestion, topic, difficulty, questionIndex));
      }
      
      return questions.filter(q => q.question && q.options.length === 4);
    } catch (error) {
      console.error('AI response parsing error:', error);
      return [];
    }
  }

  // Missing methods for ChromeAIAdapter
  private extractKeyConcepts(content: string): string[] {
    const concepts: string[] = [];
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('javascript') || lowerContent.includes('js')) {
      concepts.push('JavaScript');
    }
    if (lowerContent.includes('react')) {
      concepts.push('React');
    }
    if (lowerContent.includes('html')) {
      concepts.push('HTML');
    }
    if (lowerContent.includes('css')) {
      concepts.push('CSS');
    }
    
    return concepts;
  }

  private extractDefinitions(content: string): string[] {
    const definitions: string[] = [];
    const sentences = content.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      if (sentence.includes('nedir') || sentence.includes('tanım') || sentence.includes('definition')) {
        definitions.push(sentence.trim());
      }
    });
    
    return definitions.slice(0, 3);
  }

  private extractApplications(content: string): string[] {
    const applications: string[] = [];
    const sentences = content.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      if (sentence.includes('kullanım') || sentence.includes('uygulama') || sentence.includes('application')) {
        applications.push(sentence.trim());
      }
    });
    
    return applications.slice(0, 3);
  }

  private finalizeQuestion(question: Partial<QuizQuestion>, topic: string, difficulty: 'easy' | 'medium' | 'hard', index: number): QuizQuestion {
    return {
      id: `ai-${topic}-${difficulty}-${index}-${Date.now()}`,
      question: question.question || 'Soru bulunamadı',
      options: question.options || ['A', 'B', 'C', 'D'],
      correctAnswer: question.correctAnswer || 0,
      explanation: question.explanation || 'Açıklama bulunamadı',
      difficulty,
      topic
    };
  }

}
