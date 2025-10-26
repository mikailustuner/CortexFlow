import { useEffect, useState, useRef } from "react";
import { recentTabs, getPref, setPref, getContextGraph, getLearningProfile } from "../src/lib/idb";
import { ChromeAIAdapter, LocalStubAI, QuizQuestion } from "../src/lib/aiAdapter";

// AI Logic Start - Initialize AI Adapter
const ai = 'ai' in chrome ? new ChromeAIAdapter() : new LocalStubAI();
// CORTEXFLOW Sidepanel AI initialized

interface TabData {
  url: string;
  title: string;
  domain: string;
  topics: string[];
  ts: number;
  sample: string;
  text?: string;
}

interface ContextConnection {
  id: number;
  fromUrl: string;
  toUrl: string;
  similarity: number;
  timestamp: number;
}

export default function App() {
  const [autoSummarize, setAutoSummarize] = useState(true);
  const [learningMode, setLearningMode] = useState<'adaptive' | 'visual' | 'verbal' | 'example' | 'bullet'>('adaptive');
  const [tabs, setTabs] = useState<TabData[]>([]);
  const [contextGraph, setContextGraph] = useState<ContextConnection[]>([]);
  const [currentTab, setCurrentTab] = useState<TabData | null>(null);
  // const [aiSummary, setAiSummary] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [learningProfile, setLearningProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // NeuroFlow Start - Enhanced state variables
  const [cognitiveStyle, setCognitiveStyle] = useState<string>('simplified');
  const [cognitiveInsights, setCognitiveInsights] = useState<string>('');
  const [userIntent, setUserIntent] = useState<string>('browse');
  const [emotionalResponse, setEmotionalResponse] = useState<string>('');
  const [contextAwareMode, setContextAwareMode] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  
  // NeuroFlow: New cognitive load and focus tracking
  const [cognitiveLoad, setCognitiveLoad] = useState<number>(50);
  const [loadState, setLoadState] = useState<'chill' | 'focus' | 'overload'>('focus');
  const [focusHistory, setFocusHistory] = useState<Array<{timestamp: number, load: number}>>([]);
  const [qualityMeter, setQualityMeter] = useState<number>(85);
  // const [autoSummarizeToggle, setAutoSummarizeToggle] = useState<boolean>(true);
  const [targetLanguage, setTargetLanguage] = useState<string>('tr');
  const [manualStyleOverride, setManualStyleOverride] = useState<boolean>(false);
  // NeuroFlow End
  
  // Quiz State
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizTopic, setCurrentQuizTopic] = useState<string>('');
  const [showQuiz, setShowQuiz] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // AI Logic Start - Load data and initialize
  useEffect(() => {
    loadData();
    setupTabListener();
  }, []);

  // Debug suggestions state changes
  useEffect(() => {
    console.log('💡 Suggestions state changed:', suggestions);
    console.log('💡 Suggestions length:', suggestions.length);
    console.log('💡 Suggestions array:', suggestions);
  }, [suggestions]);

  const loadData = async () => {
    try {
      console.log('🔄 loadData started');
      setIsLoading(true);
      setError('');
      
      // NeuroFlow Start - Enhanced preferences loading
      const [autoSumPref, modePref, contextPref] = await Promise.all([
        getPref("autoSummarize"),
        getPref("learningMode"),
        chrome.storage.local.get([
          'cognitive_style', 'neuro_adaptive_mode', 'user_intent', 'context_aware_mode',
          'cognitive_load', 'load_state', 'focus_history', 'quality_meter',
          'target_language', 'manual_style_override'
        ])
      ]);
      
      console.log('🔄 Preferences loaded:', { autoSumPref, modePref, contextPref });
      
      setAutoSummarize(autoSumPref?.value ?? true);
      setLearningMode(modePref?.value ?? 'adaptive');
      setContextAwareMode(contextPref.context_aware_mode ?? true);
      setCognitiveStyle(contextPref.cognitive_style ?? 'simplified');
      setUserIntent(contextPref.user_intent ?? 'browse');
      
      // NeuroFlow: Load cognitive load data
      setCognitiveLoad(contextPref.cognitive_load ?? 50);
      setLoadState(contextPref.load_state ?? 'focus');
      setFocusHistory(contextPref.focus_history ?? []);
      setQualityMeter(contextPref.quality_meter ?? 85);
      setTargetLanguage(contextPref.target_language ?? 'tr');
      setManualStyleOverride(contextPref.manual_style_override ?? false);
      // NeuroFlow End
      
      // Load tabs and context graph
      const [tabsData, contextData, profile] = await Promise.all([
        recentTabs(10),
        getContextGraph(20),
        getLearningProfile('default_user')
      ]);
      
      setTabs(tabsData);
      setContextGraph(contextData);
      setLearningProfile(profile);
      
      // NeuroFlow Start - Enhanced cognitive data loading
      if (tabsData.length > 0) {
        const latestTab = tabsData[0];
        if (latestTab.cognitiveData) {
          setCognitiveInsights(`Engagement: ${latestTab.cognitiveData.engagementScore}% | Read Time: ${latestTab.cognitiveData.readTime}s`);
        }
        if (latestTab.userIntent) {
          setUserIntent(latestTab.userIntent);
        }
        if (latestTab.emotionalResponse) {
          setEmotionalResponse(latestTab.emotionalResponse);
        }
        
        // NeuroFlow: Load cognitive load data from latest tab
        if (latestTab.cognitiveLoad) {
          setCognitiveLoad(latestTab.cognitiveLoad.index || 50);
          setLoadState(latestTab.cognitiveLoad.state || 'focus');
          
          // Update focus history
          const newHistory = [...focusHistory, {
            timestamp: Date.now(),
            load: latestTab.cognitiveLoad.index || 50
          }].slice(-168); // Keep last 168 hours (1 week)
          setFocusHistory(newHistory);
          
          // Save to storage
          await chrome.storage.local.set({
            cognitive_load: latestTab.cognitiveLoad.index || 50,
            load_state: latestTab.cognitiveLoad.state || 'focus',
            focus_history: newHistory
          });
        }
      }
      // NeuroFlow End
      
      // Get current tab and analyze
      console.log('🔄 Getting current tab...');
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('🔄 Current tab found:', { id: tab?.id, title: tab?.title, url: tab?.url });
      
      if (tab?.id) {
        console.log('🔄 Sending REQUEST_TEXT message to tab...');
        const res = await chrome.tabs.sendMessage(tab.id, { type: "REQUEST_TEXT" }).catch((error) => {
          console.log('❌ REQUEST_TEXT failed:', error);
          return null;
        });
        
        console.log('🔄 REQUEST_TEXT response:', { hasText: !!res?.text, textLength: res?.text?.length || 0 });
        
        if (res?.text) {
          const currentTabData: TabData = {
            url: tab.url || '',
            title: tab.title || '',
            domain: new URL(tab.url || '').hostname,
            topics: [],
            ts: Date.now(),
            sample: res.text.slice(0, 400),
            text: res.text
          };
          setCurrentTab(currentTabData);
          console.log('🔄 Current tab data set:', { hasText: !!currentTabData.text, hasSample: !!currentTabData.sample });
          
          console.log('🤖 autoSummarize check:', { autoSummarize, hasCurrentTab: !!currentTabData });
          if (autoSummarize) {
            console.log('🤖 Calling generateAIContent...');
            await generateAIContent(currentTabData);
          } else {
            console.log('🤖 autoSummarize is false, skipping generateAIContent');
          }
        } else {
          console.log('❌ No text content received from tab');
        }
      } else {
        console.log('❌ No active tab found');
      }
      
      setSuccessMessage('Data loaded successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('CORTEXFLOW: Load data error', error);
      setError('Error loading data. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIContent = async (tabData: TabData) => {
    try {
      console.log('🤖 generateAIContent called with tabData:', {
        hasText: !!tabData.text,
        hasSample: !!tabData.sample,
        textLength: tabData.text?.length || 0,
        sampleLength: tabData.sample?.length || 0,
        title: tabData.title
      });
      
      setIsLoading(true);
      setError('');
      
      // Skip AI summary generation
      // setAiSummary('');
      
      // Generate topic-based suggestions
      console.log('💡 About to call generateTopicSuggestions...');
      const suggestions = await generateTopicSuggestions(tabData.text || tabData.sample, tabData.title || '');
      console.log('💡 generateTopicSuggestions returned:', suggestions);
      setSuggestions(suggestions);
      console.log('💡 Suggestions state set to:', suggestions);
      
      // AI content generated
      setSuccessMessage('AI content generated successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('CORTEXFLOW: AI content generation error', error);
      setError('Error generating AI content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const setupTabListener = () => {
    // Listen for tab changes
    chrome.tabs.onActivated.addListener(() => {
      setTimeout(loadData, 500); // Small delay to ensure tab is ready
    });
    
    chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
      if (changeInfo.status === 'complete') {
        setTimeout(loadData, 1000);
      }
    });
    
    // Listen for quiz messages
    chrome.runtime.onMessage.addListener((msg, _sender, _sendResponse) => {
      console.log('📨 Sidepanel received message:', msg.type);
      
      if (msg.type === 'QUIZ_GENERATED') {
        console.log('🎯 Quiz: Received quiz questions:', msg.questions?.length || 0);
        if (msg.questions && msg.questions.length > 0) {
          setQuizQuestions(msg.questions);
          setCurrentQuizTopic(msg.topic || 'General Topic');
          setShowQuiz(true);
          setQuizAnswers({});
          setQuizScore(null);
          setSuccessMessage(`🎯 ${msg.questions.length} quiz questions created: "${msg.topic || 'General Topic'}"`);
          setTimeout(() => setSuccessMessage(''), 5000);
        } else {
          console.log('❌ No quiz questions received');
        }
      }
    });
  };
  // AI Logic End

  // AI Logic Start - Mind Graph Visualization
  useEffect(() => {
    if (canvasRef.current && contextGraph.length > 0) {
      drawMindGraph();
    }
  }, [contextGraph, tabs]);

  const drawMindGraph = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width = 400;
    const height = canvas.height = 300;
    
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#f8fafc');
    gradient.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Calculate node positions using circular layout
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.3;
    const nodeCount = Math.min(tabs.length, 8); // Limit to 8 nodes for clarity
    
    const nodePositions: Array<{x: number, y: number, tab: TabData}> = [];
    
    // Calculate positions for nodes in a circle
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i * 2 * Math.PI) / nodeCount;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      nodePositions.push({ x, y, tab: tabs[i] });
    }
    
    // Draw connections with better styling
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    contextGraph.slice(0, 10).forEach(conn => {
      const fromPos = nodePositions.find(pos => pos.tab.url === conn.fromUrl);
      const toPos = nodePositions.find(pos => pos.tab.url === conn.toUrl);
      
      if (fromPos && toPos) {
        // Connection strength based on similarity
        const alpha = Math.min(conn.similarity / 100, 0.8);
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.moveTo(fromPos.x, fromPos.y);
        ctx.lineTo(toPos.x, toPos.y);
        ctx.stroke();
      }
    });
    
    // Reset alpha
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    
    // Draw nodes with better styling
    nodePositions.forEach((pos) => {
      const isCurrent = pos.tab.url === currentTab?.url;
      const isConnected = contextGraph.some(conn => 
        conn.fromUrl === pos.tab.url || conn.toUrl === pos.tab.url
      );
      
      // Node background
      ctx.fillStyle = isCurrent ? '#3b82f6' : isConnected ? '#10b981' : '#6b7280';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isCurrent ? 12 : 8, 0, 2 * Math.PI);
      ctx.fill();
      
      // Node border
      ctx.strokeStyle = isCurrent ? '#1d4ed8' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isCurrent ? 12 : 8, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Node label with better positioning
      const label = pos.tab.title.length > 12 ? 
        pos.tab.title.substring(0, 12) + '...' : 
        pos.tab.title;
      
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      
      // Calculate label position to avoid overlap
      const labelY = pos.y > centerY ? pos.y + 25 : pos.y - 15;
      
      // Add background for text readability
      const textWidth = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(pos.x - textWidth/2 - 4, labelY - 12, textWidth + 8, 16);
      
      // Draw text
      ctx.fillStyle = '#1e293b';
      ctx.fillText(label, pos.x, labelY);
    });
    
    // Draw center node if there's a current tab
    if (currentTab) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 6, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 6, 0, 2 * Math.PI);
      ctx.stroke();
    }
    
    // Add title
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Mind Map', centerX, 20);
    
    // Add legend
    ctx.font = '10px Arial';
    ctx.fillStyle = '#6b7280';
    ctx.fillText(`${nodeCount} pages • ${contextGraph.length} connections`, centerX, height - 10);
  };
  // AI Logic End

  // const copyToClipboard = async (text: string) => {
  //   try {
  //     await navigator.clipboard.writeText(text);
  //     // Copied to clipboard
  //     setSuccessMessage('Copied to clipboard!');
  //     setTimeout(() => setSuccessMessage(''), 2000);
  //   } catch (error) {
  //     console.error('CORTEXFLOW: Copy error', error);
  //     setError('Error copying to clipboard');
  //     setTimeout(() => setError(''), 3000);
  //   }
  // };

  const openSuggestion = async (suggestion: string) => {
    console.log('🔍 Suggestion clicked:', suggestion);
    console.log('🔍 Suggestion type:', typeof suggestion);
    console.log('🔍 Suggestion length:', suggestion.length);
    
    try {
      // Show immediate feedback
      setSuccessMessage(`🔍 Opening: "${suggestion}"`);
      
      // Method 1: Try background script
      try {
        console.log('🔍 Trying background script method...');
        const response = await chrome.runtime.sendMessage({
          type: 'OPEN_SUGGESTION',
          suggestion: suggestion
        });
        
        console.log('🔍 Background script response:', response);
        
        if (response?.success) {
          console.log('✅ Suggestion opened via background script');
          setSuccessMessage(`✅ Search opened: "${suggestion}"`);
          setTimeout(() => setSuccessMessage(''), 3000);
          return;
        }
    } catch (error) {
        console.log('❌ Background script failed:', error);
      }
      
      // Method 2: Direct window.open
      try {
        console.log('🔍 Trying window.open method...');
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(suggestion)}`;
        console.log('🔍 Search URL:', searchUrl);
        
        const newWindow = window.open(searchUrl, '_blank');
        
        if (newWindow) {
          console.log('✅ Suggestion opened via window.open');
          setSuccessMessage(`✅ Search opened: "${suggestion}"`);
          setTimeout(() => setSuccessMessage(''), 3000);
          return;
        } else {
          console.log('❌ window.open returned null/undefined');
        }
      } catch (error) {
        console.log('❌ window.open failed:', error);
      }
      
      // Method 3: Copy to clipboard
      try {
        console.log('🔍 Trying clipboard method...');
        await navigator.clipboard.writeText(suggestion);
        setSuccessMessage(`📋 Copied to clipboard: "${suggestion}"`);
        setTimeout(() => setSuccessMessage(''), 3000);
        console.log('✅ Suggestion copied to clipboard');
      } catch (error) {
        console.log('❌ Clipboard failed:', error);
        setError('Suggestion could not be opened. Please search manually.');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      console.error('Error opening suggestion:', error);
      setError('Error occurred while opening suggestion.');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Quiz Functions
  const handleQuizAnswer = (questionId: string, answerIndex: number) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const submitQuiz = () => {
    let correct = 0;
    quizQuestions.forEach(question => {
      if (quizAnswers[question.id] === question.correctAnswer) {
        correct++;
      }
    });
    
    const score = Math.round((correct / quizQuestions.length) * 100);
    setQuizScore(score);
    
    if (score >= 80) {
      setSuccessMessage(`🎉 Excellent! Your quiz score: ${score}%`);
    } else if (score >= 60) {
      setSuccessMessage(`👍 Good! Your quiz score: ${score}%`);
    } else {
      setSuccessMessage(`📚 You need more practice. Score: ${score}%`);
    }
    
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizScore(null);
  };

  const closeQuiz = () => {
    setShowQuiz(false);
    setQuizQuestions([]);
    setCurrentQuizTopic('');
    setQuizAnswers({});
    setQuizScore(null);
  };


  const generateTopicSuggestions = async (content: string, _title: string): Promise<string[]> => {
    try {
      console.log('💡 Generating content-based suggestions...');
      console.log('💡 Content sample:', content.substring(0, 200) + '...');
      
      // Extract actual topics from the real content
      const topics = extractTopicsFromContent(content);
      console.log('💡 Extracted topics from content:', topics);
      
      // Generate suggestions based on actual content analysis
      const suggestions: string[] = [];
      
      // Analyze content for specific concepts and generate related searches
      const lowerContent = content.toLowerCase();
      
      // JavaScript related content
      if (lowerContent.includes('javascript') || lowerContent.includes('js')) {
        if (lowerContent.includes('giriş') || lowerContent.includes('başlangıç') || lowerContent.includes('temel')) {
          suggestions.push('JavaScript temel kavramlar');
          suggestions.push('JavaScript değişkenler ve veri tipleri');
          suggestions.push('JavaScript fonksiyonlar nasıl yazılır');
        }
        if (lowerContent.includes('dom') || lowerContent.includes('element')) {
          suggestions.push('JavaScript DOM manipülasyonu');
          suggestions.push('JavaScript event handling');
        }
        if (lowerContent.includes('array') || lowerContent.includes('dizi')) {
          suggestions.push('JavaScript array metodları');
          suggestions.push('JavaScript dizi işlemleri');
        }
        if (lowerContent.includes('object') || lowerContent.includes('nesne')) {
          suggestions.push('JavaScript object oriented programming');
          suggestions.push('JavaScript prototip zinciri');
        }
        if (lowerContent.includes('async') || lowerContent.includes('promise')) {
          suggestions.push('JavaScript asenkron programlama');
          suggestions.push('JavaScript Promise ve async/await');
        }
      }
      
      // HTML/CSS related content
      if (lowerContent.includes('html')) {
        if (lowerContent.includes('semantic') || lowerContent.includes('semantik')) {
          suggestions.push('HTML5 semantik etiketler');
          suggestions.push('HTML accessibility best practices');
        }
        suggestions.push('HTML form validation');
        suggestions.push('HTML meta tags ve SEO');
      }
      
      if (lowerContent.includes('css')) {
        if (lowerContent.includes('flexbox') || lowerContent.includes('grid')) {
          suggestions.push('CSS Flexbox vs Grid karşılaştırması');
          suggestions.push('CSS responsive design teknikleri');
        }
        suggestions.push('CSS preprocessors (SASS, LESS)');
        suggestions.push('CSS animation ve transition');
      }
      
      // Programming concepts
      if (lowerContent.includes('algoritma') || lowerContent.includes('algorithm')) {
        suggestions.push('Algoritma karmaşıklığı analizi');
        suggestions.push('Veri yapıları ve algoritmalar');
      }
      
      if (lowerContent.includes('debug') || lowerContent.includes('hata')) {
        suggestions.push('JavaScript debugging teknikleri');
        suggestions.push('Web development debugging tools');
      }
      
      // Web development concepts
      if (lowerContent.includes('api') || lowerContent.includes('rest')) {
        suggestions.push('RESTful API tasarım prensipleri');
        suggestions.push('API testing ve documentation');
      }
      
      if (lowerContent.includes('security') || lowerContent.includes('güvenlik')) {
        suggestions.push('Web güvenlik best practices');
        suggestions.push('XSS ve CSRF koruması');
      }
      
      // If no specific topics found, generate general learning suggestions
      if (suggestions.length === 0) {
        // Extract key terms and create learning-focused suggestions
        const keyTerms = topics.slice(0, 3);
        keyTerms.forEach(term => {
          if (term.length > 3) {
            suggestions.push(`${term} öğrenme rehberi`);
            suggestions.push(`${term} pratik örnekleri`);
            suggestions.push(`${term} en iyi uygulamalar`);
          }
        });
      }
      
      // Fallback suggestions if still empty
      if (suggestions.length === 0) {
        suggestions.push('Web development öğrenme kaynakları');
        suggestions.push('Programlama temel kavramlar');
        suggestions.push('Modern web teknolojileri');
      }
      
      // Remove duplicates and limit to 6 suggestions
      const uniqueSuggestions = [...new Set(suggestions)].slice(0, 6);
      console.log('💡 Generated content-based suggestions:', uniqueSuggestions);
      
      return uniqueSuggestions;
    } catch (error) {
      console.error('Topic suggestions generation error:', error);
      return [
        'İlgili konuları araştır',
        'Daha fazla bilgi edin',
        'Benzer konuları keşfet'
      ];
    }
  };

  const extractTopicsFromContent = (content: string): string[] => {
    // Extract meaningful technical terms and concepts
    const technicalTerms = [
      'javascript', 'js', 'html', 'css', 'react', 'vue', 'angular', 'node', 'npm',
      'dom', 'api', 'json', 'ajax', 'async', 'promise', 'callback', 'function',
      'variable', 'array', 'object', 'class', 'method', 'property', 'event',
      'browser', 'server', 'client', 'database', 'sql', 'mongodb', 'mysql',
      'git', 'github', 'version', 'control', 'debug', 'error', 'exception',
      'algorithm', 'data', 'structure', 'loop', 'condition', 'recursion',
      'security', 'authentication', 'authorization', 'encryption', 'hash',
      'responsive', 'mobile', 'desktop', 'tablet', 'framework', 'library',
      'component', 'module', 'package', 'dependency', 'import', 'export',
      'template', 'syntax', 'semantic', 'accessibility', 'seo', 'performance',
      'optimization', 'testing', 'unit', 'integration', 'deployment', 'hosting'
    ];
    
    const turkishTerms = [
      'programlama', 'yazılım', 'geliştirme', 'web', 'site', 'sayfa', 'tasarım',
      'kod', 'fonksiyon', 'değişken', 'dizi', 'nesne', 'sınıf', 'metod',
      'tarayıcı', 'sunucu', 'veritabanı', 'hata', 'algoritma', 'veri', 'yapı',
      'döngü', 'koşul', 'güvenlik', 'kimlik', 'doğrulama', 'şifreleme',
      'duyarlı', 'mobil', 'masaüstü', 'çerçeve', 'kütüphane', 'bileşen',
      'modül', 'paket', 'bağımlılık', 'içe', 'dışa', 'aktarım', 'şablon',
      'sözdizimi', 'semantik', 'erişilebilirlik', 'performans', 'optimizasyon',
      'test', 'birim', 'entegrasyon', 'dağıtım', 'barındırma', 'temel', 'giriş',
      'başlangıç', 'öğrenme', 'rehber', 'kılavuz', 'örnek', 'uygulama'
    ];
    
    const allTerms = [...technicalTerms, ...turkishTerms];
    
    // Find technical terms in content
    const foundTerms = allTerms.filter(term => 
      content.toLowerCase().includes(term.toLowerCase())
    );
    
    // Also extract meaningful words (longer than 4 characters)
    const words = content.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 4 && word.length < 20);
    
    // Count word frequency
    const wordCount: { [key: string]: number } = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    // Get most frequent meaningful words
    const frequentWords = Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word)
      .filter(word => !['this', 'that', 'with', 'from', 'they', 'have', 'been', 'were', 'said', 'each', 'which', 'their', 'time', 'will', 'about', 'there', 'could', 'other', 'after', 'first', 'well', 'also', 'where', 'much', 'some', 'these', 'would', 'into', 'has', 'more', 'very', 'what', 'know', 'just', 'like', 'over', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'life', 'only', 'can', 'still', 'should', 'now', 'may', 'say', 'each', 'which', 'she', 'do', 'how', 'its', 'if', 'up', 'out', 'many', 'then', 'them', 'can', 'only', 'other', 'new', 'some', 'what', 'time', 'there', 'very', 'when', 'much', 'then', 'no', 'look', 'him', 'two', 'more', 'go', 'no', 'way', 'could', 'my', 'than', 'first', 'been', 'call', 'who', 'its', 'now', 'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part', 'mustafa', 'gözcü', 'follow', 'min', 'read', 'share', 'press', 'enter', 'click', 'view', 'image', 'full', 'size', 'photo', 'blake', 'connally', 'unsplash', 'herkese', 'selamla', 'böyle', 'şey', 'sayfada', 'yok', 'ama', 'çıkıyor', 'düzelt', 'şunu', 'konudan', 'alakasız', 'birşeyler', 'eklemesin', 'direkt', 'metin', 'alıp', 'chrome', 'built', 'apisi', 'kullanarak', 'oluştursun', 'oluşturacağı', 'şeyi'].includes(word));
    
    // Combine technical terms and frequent words, prioritize technical terms
    const allTopics = [...foundTerms, ...frequentWords];
    
    // Remove duplicates and return top 5
    return [...new Set(allTopics)].slice(0, 5);
  };

  const generateTestQuiz = async () => {
    try {
      console.log('🎯 Generating test quiz...');
      console.log('Current tab:', currentTab);
      setSuccessMessage('🎯 Creating test quiz...');
      
      // Try to get current tab content first
      let content = currentTab?.text || currentTab?.sample || '';
      let topic = currentTab?.title || 'Test Topic';
      
      console.log('📄 Initial content check:', { 
        hasCurrentTab: !!currentTab, 
        hasText: !!currentTab?.text, 
        hasSample: !!currentTab?.sample,
        contentLength: content.length 
      });
      
      // If no content, try to get it from current tab
      if (!content || content.length < 100) {
        console.log('📄 No sufficient content in currentTab, fetching from active tab...');
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          console.log('📄 Active tab found:', { id: tab?.id, title: tab?.title });
          
          if (tab?.id) {
            const res = await chrome.tabs.sendMessage(tab.id, { type: "REQUEST_TEXT" }).catch((error) => {
              console.log('❌ Error sending REQUEST_TEXT:', error);
              return null;
            });
            
            if (res?.text) {
              content = res.text;
              topic = tab.title || 'Test Topic';
              console.log('📄 Content fetched from active tab:', content.length, 'characters');
            } else {
              console.log('❌ No text received from active tab');
            }
          }
        } catch (error) {
          console.log('❌ Error fetching content from active tab:', error);
        }
      }
      
      console.log('📄 Final content check:', { 
        contentLength: content.length, 
        topic: topic,
        isSufficient: content.length > 100 
      });
      
      if (content && content.length > 100) {
        console.log('🎯 Content is sufficient, generating quiz...');
        
        // Try direct AI call first (more reliable)
        try {
          console.log('🔄 Trying direct AI call...');
          const questions = await ai.generateQuizQuestions(content, topic, 'medium');
          console.log('🎯 Direct AI call result:', { questionsCount: questions?.length || 0, questions });
          
          if (questions && questions.length > 0) {
            setQuizQuestions(questions);
            setCurrentQuizTopic(topic);
            setShowQuiz(true);
            setQuizAnswers({});
            setQuizScore(null);
            setSuccessMessage(`🎯 ${questions.length} test quiz questions created!`);
            setTimeout(() => setSuccessMessage(''), 5000);
            return;
          }
        } catch (directError) {
          console.error('❌ Direct AI call failed:', directError);
        }
        
        // Fallback: Try background script
        try {
          console.log('🔄 Trying background script...');
          const response = await chrome.runtime.sendMessage({
            type: 'GENERATE_QUIZ',
            content: content,
            topic: topic,
            difficulty: 'medium'
          });
          
          console.log('🎯 Background script response:', response);
        
          if (response?.questions?.length > 0) {
            setQuizQuestions(response.questions);
            setCurrentQuizTopic(topic);
            setShowQuiz(true);
            setQuizAnswers({});
            setQuizScore(null);
            setSuccessMessage(`🎯 ${response.questions.length} test quiz questions created!`);
            setTimeout(() => setSuccessMessage(''), 5000);
          } else {
            console.log('❌ No questions in background response:', response);
            setError('Quiz questions could not be created. Content might be insufficient.');
            setTimeout(() => setError(''), 3000);
          }
        } catch (messageError) {
          console.error('❌ Background script error:', messageError);
          setError('Quiz could not be created. Please refresh the page and try again.');
          setTimeout(() => setError(''), 3000);
        }
      } else {
        console.log('❌ Insufficient content for quiz:', { contentLength: content?.length || 0 });
        setError(`More content needed to create quiz. Current: ${content?.length || 0} characters (minimum 100 required)`);
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      console.error('Test quiz generation error:', error);
      setError('Error occurred while creating quiz: ' + (error instanceof Error ? error.message : String(error)));
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{ 
        padding: '0', 
        maxWidth: '420px', 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        color: '#1a202c'
      }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '20px',
        marginBottom: '0',
        borderRadius: '0 0 16px 16px',
        boxShadow: '0 4px 20px rgba(102, 126, 234, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ 
            fontSize: '28px', 
            marginRight: '12px',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
          }}>🧠</div>
          <div>
            <h1 style={{ 
              margin: 0, 
              fontSize: '20px', 
              fontWeight: '700',
              letterSpacing: '-0.5px'
            }}>CORTEXFLOW</h1>
            <p style={{ 
              margin: '4px 0 0 0', 
              fontSize: '12px', 
              opacity: 0.9,
              fontWeight: '500'
            }}>NeuroFlow Edition - Cognitive AI</p>
          </div>
        </div>
        <div style={{ 
          fontSize: '11px', 
          opacity: 0.8,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px'
        }}>
          <span>✨ Smart Content Analysis</span>
          <span>•</span>
          <span>🎯 Personalized Summary</span>
        </div>
        
        {/* NeuroFlow Start - Cognitive Load Indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 12px',
          backgroundColor: 'rgba(255,255,255,0.2)',
          borderRadius: '8px',
          fontSize: '11px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>🧠</span>
            <span>Load: {Math.round(cognitiveLoad)}%</span>
          </div>
          <div style={{ 
            width: '60px', 
            height: '4px', 
            backgroundColor: 'rgba(255,255,255,0.3)',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${cognitiveLoad}%`,
              height: '100%',
              backgroundColor: loadState === 'overload' ? '#ef4444' : 
                              loadState === 'chill' ? '#10b981' : '#f59e0b',
              transition: 'all 0.3s ease'
            }} />
          </div>
          <span style={{ 
            textTransform: 'uppercase', 
            fontWeight: '600',
            color: loadState === 'overload' ? '#fecaca' : 
                   loadState === 'chill' ? '#bbf7d0' : '#fef3c7'
          }}>
            {loadState}
          </span>
        </div>
        {/* NeuroFlow End */}
      </div>

        {/* Content Container */}
        <div style={{ padding: '20px' }}>
          {/* Error Message */}
          {error && (
            <div style={{
              marginBottom: '16px',
              padding: '12px 16px',
              backgroundColor: '#fef2f2',
              border: '2px solid #fecaca',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '16px' }}>⚠️</span>
              {error}
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div style={{
              marginBottom: '16px',
              padding: '12px 16px',
              backgroundColor: '#f0fdf4',
              border: '2px solid #bbf7d0',
              borderRadius: '8px',
              color: '#16a34a',
              fontSize: '13px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '16px' }}>✅</span>
              {successMessage}
            </div>
          )}
        {/* Context-Aware Status */}
        <div style={{ 
          marginBottom: '20px',
          padding: '20px',
          backgroundColor: contextAwareMode ? '#f0f9ff' : '#f8f9fa',
          borderRadius: '16px',
          border: `2px solid ${contextAwareMode ? '#3b82f6' : '#e2e8f0'}`,
          boxShadow: contextAwareMode ? '0 6px 20px rgba(59, 130, 246, 0.15)' : '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start',
              marginBottom: '12px'
            }}>
              <div style={{ flex: 1, marginRight: '16px' }}>
                <h4 style={{ 
                  margin: '0 0 8px 0', 
                  color: contextAwareMode ? '#1e40af' : '#64748b', 
                  fontSize: '16px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '20px' }}>🎯</span>
                  Context-Aware Mode: <span style={{ color: contextAwareMode ? '#059669' : '#dc2626' }}>{contextAwareMode ? 'ACTIVE' : 'INACTIVE'}</span>
                </h4>
                <div style={{ 
                  color: contextAwareMode ? '#1e40af' : '#64748b',
                  fontWeight: '500',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}>
                  <span>Style: <strong style={{ textTransform: 'capitalize' }}>{cognitiveStyle}</strong></span>
                  <span>•</span>
                  <span>Mode: <strong style={{ textTransform: 'capitalize' }}>{userIntent}</strong></span>
                </div>
              </div>
              
              {/* Toggle Switch */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                minWidth: '80px'
              }}>
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  cursor: 'pointer',
                  padding: '8px 12px',
                  backgroundColor: contextAwareMode ? '#3b82f6' : '#e2e8f0',
                  borderRadius: '20px',
                  transition: 'all 0.3s ease',
                  boxShadow: contextAwareMode ? '0 2px 8px rgba(59, 130, 246, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                  border: contextAwareMode ? '2px solid #2563eb' : '2px solid #d1d5db'
                }}>
                  <input
                    type="checkbox"
                    checked={contextAwareMode}
                    onChange={async (e) => {
                      const value = e.target.checked;
                      setContextAwareMode(value);
                      await chrome.storage.local.set({ context_aware_mode: value });
                    }}
                    style={{ 
                      marginRight: '8px',
                      transform: 'scale(1.1)',
                      accentColor: '#ffffff'
                    }}
                  />
                  <span style={{ 
                    fontSize: '12px', 
                    fontWeight: '600',
                    color: contextAwareMode ? 'white' : '#6b7280',
                    whiteSpace: 'nowrap'
                  }}>Activate</span>
                </label>
                <div style={{
                  fontSize: '10px',
                  color: contextAwareMode ? '#3b82f6' : '#9ca3af',
                  marginTop: '4px',
                  textAlign: 'center'
                }}>
                  {contextAwareMode ? 'On' : 'Off'}
                </div>
              </div>
            </div>
          </div>
          
          {/* Intent Display */}
          {userIntent && (
            <div style={{ 
              marginBottom: '12px', 
              padding: '12px 16px',
              backgroundColor: contextAwareMode ? 'rgba(59, 130, 246, 0.1)' : '#f1f5f9',
              borderRadius: '12px',
              border: `1px solid ${contextAwareMode ? '#3b82f6' : '#e2e8f0'}`,
              fontSize: '12px', 
              color: contextAwareMode ? '#1e40af' : '#64748b',
              fontWeight: '600'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '16px' }}>
                  {userIntent === 'study' ? '📚' : 
                   userIntent === 'work' ? '💼' : 
                   userIntent === 'research' ? '🔍' : 
                   userIntent === 'prepare' ? '🎯' : '🌐'}
                </span>
                <span>Current Intent: <strong style={{ textTransform: 'capitalize' }}>{userIntent}</strong></span>
              </div>
              {cognitiveInsights && (
                <div style={{ fontSize: '11px', opacity: 0.8 }}>
                  📊 {cognitiveInsights}
                </div>
              )}
            </div>
          )}
          
          {/* Emotional Response Display */}
          {emotionalResponse && (
            <div style={{ 
              padding: '12px 16px',
              backgroundColor: contextAwareMode ? 'rgba(16, 185, 129, 0.1)' : '#f0fdf4',
              borderRadius: '12px',
              border: `1px solid ${contextAwareMode ? '#10b981' : '#d1fae5'}`,
              fontSize: '12px', 
              color: contextAwareMode ? '#065f46' : '#047857',
              fontWeight: '500',
              fontStyle: 'italic'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '16px' }}>💝</span>
                <span style={{ fontWeight: '600' }}>AI Emotional Response:</span>
              </div>
              <div style={{ fontSize: '11px', lineHeight: '1.4' }}>
                {emotionalResponse.substring(0, 120)}...
              </div>
            </div>
          )}
        </div>

        {/* NeuroFlow Start - Quality Meter and Focus History */}
        <div style={{ 
          marginBottom: '20px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{ 
            margin: '0 0 16px 0', 
            color: '#1e293b', 
            fontSize: '16px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>📊</span> NeuroFlow Analytics
          </h3>
          
          {/* Quality Meter */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '8px'
            }}>
              <span style={{ 
                fontSize: '13px', 
                fontWeight: '600', 
                color: '#374151' 
              }}>
                🎯 Information Retention Score
              </span>
              <span style={{ 
                fontSize: '12px', 
                fontWeight: '700',
                color: qualityMeter > 80 ? '#10b981' : qualityMeter > 60 ? '#f59e0b' : '#ef4444'
              }}>
                {qualityMeter}%
              </span>
            </div>
            <div style={{ 
              width: '100%', 
              height: '8px', 
              backgroundColor: '#e5e7eb',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${qualityMeter}%`,
                height: '100%',
                background: qualityMeter > 80 ? 'linear-gradient(90deg, #10b981, #059669)' :
                           qualityMeter > 60 ? 'linear-gradient(90deg, #f59e0b, #d97706)' :
                           'linear-gradient(90deg, #ef4444, #dc2626)',
                transition: 'all 0.3s ease'
              }} />
            </div>
          </div>
          
          {/* Focus History Chart */}
          <div>
            <div style={{ 
              fontSize: '13px', 
              fontWeight: '600', 
              color: '#374151',
              marginBottom: '8px'
            }}>
              📈 Last 7 Days Focus Trend
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'end',
              height: '60px',
              gap: '2px',
              padding: '8px',
              backgroundColor: '#f8fafc',
              borderRadius: '6px',
              border: '1px solid #e2e8f0'
            }}>
              {focusHistory.slice(-24).map((point, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    height: `${Math.max(4, (point.load / 100) * 40)}px`,
                    backgroundColor: point.load > 70 ? '#ef4444' : 
                                   point.load > 30 ? '#f59e0b' : '#10b981',
                    borderRadius: '1px',
                    opacity: 0.8
                  }}
                />
              ))}
            </div>
            <div style={{ 
              fontSize: '11px', 
              color: '#64748b',
              marginTop: '4px',
              textAlign: 'center'
            }}>
              Last 24 hours • Average: {Math.round(focusHistory.slice(-24).reduce((a, b) => a + b.load, 0) / Math.max(1, focusHistory.slice(-24).length))}%
            </div>
          </div>
        </div>
        {/* NeuroFlow End */}

        {/* Controls */}
        <div style={{ 
          marginBottom: '20px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{ 
            margin: '0 0 16px 0', 
            color: '#1e293b', 
            fontSize: '16px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚙️</span> Settings
          </h3>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              cursor: 'pointer',
              padding: '12px',
              backgroundColor: autoSummarize ? '#f0f9ff' : '#f8f9fa',
              borderRadius: '8px',
              border: `2px solid ${autoSummarize ? '#3b82f6' : '#e2e8f0'}`,
              transition: 'all 0.2s ease'
            }}>
              <input
                type="checkbox"
                checked={autoSummarize}
                onChange={async (e) => {
                  const value = e.target.checked;
                  setAutoSummarize(value);
                  await setPref("autoSummarize", value);
                  if (value && currentTab) {
                    await generateAIContent(currentTab);
                  }
                }}
                style={{ 
                  marginRight: '12px',
                  transform: 'scale(1.2)',
                  accentColor: '#3b82f6'
                }}
              />
              <div>
                <span style={{ 
                  fontSize: '14px', 
                  fontWeight: '600',
                  color: autoSummarize ? '#1e40af' : '#64748b'
                }}>🤖 Auto Summary</span>
                <div style={{ 
                  fontSize: '11px', 
                  color: autoSummarize ? '#1e40af' : '#64748b',
                  marginTop: '2px'
                }}>
                  Automatically analyze pages and generate summaries
                </div>
              </div>
            </label>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontSize: '13px', 
              color: '#374151',
              fontWeight: '600'
            }}>
              🎓 Learning Mode:
            </label>
            <select 
              value={learningMode} 
              onChange={async (e) => {
                const value = e.target.value as any;
                setLearningMode(value);
                await setPref("learningMode", value);
              }}
              style={{ 
                width: '100%', 
                padding: '12px', 
                border: '2px solid #e2e8f0', 
                borderRadius: '8px',
                fontSize: '13px',
                backgroundColor: '#ffffff',
                color: '#374151',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
            >
              <option value="adaptive">🎯 Adaptive</option>
              <option value="visual">👁️ Visual</option>
              <option value="verbal">📝 Verbal</option>
              <option value="example">💡 Example-based</option>
              <option value="bullet">📋 List-based</option>
            </select>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontSize: '13px', 
              color: '#374151',
              fontWeight: '600'
            }}>
              🧠 Cognitive Style (NeuroFlow):
            </label>
            <select 
              value={cognitiveStyle} 
              onChange={async (e) => {
                const value = e.target.value;
                setCognitiveStyle(value);
                await chrome.storage.local.set({ cognitive_style: value });
              }}
              style={{ 
                width: '100%', 
                padding: '12px', 
                border: '2px solid #e2e8f0', 
                borderRadius: '8px',
                fontSize: '13px',
                backgroundColor: '#ffffff',
                color: '#374151',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
            >
              <option value="visual">👁️ Visual (Icons, Structure)</option>
              <option value="example">💡 Example (Analogies, Cases)</option>
              <option value="bullet">📋 List (Points, Items)</option>
              <option value="simplified">🎯 Simplified (Clear, Short)</option>
              <option value="narrative">📖 Narrative (Story, Flow)</option>
            </select>
          </div>
          
          {/* NeuroFlow Start - Additional Controls */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontSize: '13px', 
              color: '#374151',
              fontWeight: '600'
            }}>
              🌐 Target Language:
            </label>
            <select 
              value={targetLanguage} 
              onChange={async (e) => {
                const value = e.target.value;
                setTargetLanguage(value);
                await chrome.storage.local.set({ target_language: value });
              }}
              style={{ 
                width: '100%', 
                padding: '12px', 
                border: '2px solid #e2e8f0', 
                borderRadius: '8px',
                fontSize: '13px',
                backgroundColor: '#ffffff',
                color: '#374151',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
            >
              <option value="tr">🇹🇷 Turkish</option>
              <option value="en">🇺🇸 English</option>
              <option value="auto">🤖 Auto</option>
            </select>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              cursor: 'pointer',
              padding: '12px',
              backgroundColor: manualStyleOverride ? '#f0f9ff' : '#f8f9fa',
              borderRadius: '8px',
              border: `2px solid ${manualStyleOverride ? '#3b82f6' : '#e2e8f0'}`,
              transition: 'all 0.2s ease'
            }}>
              <input
                type="checkbox"
                checked={manualStyleOverride}
                onChange={async (e) => {
                  const value = e.target.checked;
                  setManualStyleOverride(value);
                  await chrome.storage.local.set({ manual_style_override: value });
                }}
                style={{ 
                  marginRight: '12px',
                  transform: 'scale(1.2)',
                  accentColor: '#3b82f6'
                }}
              />
              <div>
                <span style={{ 
                  fontSize: '14px', 
                  fontWeight: '600',
                  color: manualStyleOverride ? '#1e40af' : '#64748b'
                }}>🎛️ Manual Style Override (1 hour)</span>
                <div style={{ 
                  fontSize: '11px', 
                  color: manualStyleOverride ? '#1e40af' : '#64748b',
                  marginTop: '2px'
                }}>
                  Temporarily change cognitive style manually
                </div>
              </div>
            </label>
          </div>
          {/* NeuroFlow End */}
          
          {/* Test Buttons */}
          <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              onClick={generateTestQuiz}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: '0 2px 4px rgba(139, 92, 246, 0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              🎯 Create Test Quiz
            </button>
            <button
              onClick={async () => {
                try {
                  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
                  if (tab?.id) {
                    await chrome.tabs.sendMessage(tab.id, { type: 'TEST_SUGGESTIONS' });
                    console.log('✅ Test suggestions sent to content script');
                    setSuccessMessage('Test suggestions sent!');
                    setTimeout(() => setSuccessMessage(''), 3000);
                  }
                } catch (error) {
                  console.error('❌ Error sending test suggestions:', error);
                  setError('Test suggestions could not be sent');
                  setTimeout(() => setError(''), 3000);
                }
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              💡 Test Suggestions Popup
            </button>
          </div>
        </div>

        {/* Mind Graph */}
        <div style={{ 
          marginBottom: '20px',
          padding: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0'
        }}>
          <h4 style={{ 
            margin: '0 0 16px 0', 
            color: '#1e293b', 
            fontSize: '16px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>🧠</span> Mind Map
          </h4>
          <canvas 
            ref={canvasRef}
            style={{ 
              width: '100%', 
              height: '200px', 
              border: '2px solid #e2e8f0',
              borderRadius: '8px',
              backgroundColor: '#f8fafc'
            }}
          />
          <div style={{ 
            marginTop: '12px', 
            padding: '8px 12px',
            backgroundColor: '#f1f5f9',
            borderRadius: '6px',
            fontSize: '12px', 
            color: '#64748b',
            fontWeight: '500',
            textAlign: 'center'
          }}>
            {contextGraph.length} connections • {tabs.length} pages analyzed
          </div>
        </div>


        {/* Quiz Section */}
        {showQuiz && quizQuestions.length > 0 && (
          <div style={{ 
            marginBottom: '20px',
            padding: '20px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '16px' 
            }}>
              <h4 style={{ 
                margin: 0, 
                color: '#1e293b', 
                fontSize: '16px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>🎯</span> Quiz: {currentQuizTopic}
              </h4>
              <button
                onClick={closeQuiz}
                style={{
                  padding: '6px 12px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                ✕ Close
              </button>
            </div>
            
            {quizScore === null ? (
              <div>
                {quizQuestions.map((question, index) => (
                  <div key={question.id} style={{ marginBottom: '20px' }}>
                    <h5 style={{ 
                      margin: '0 0 12px 0', 
                      color: '#374151', 
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>
                      {index + 1}. {question.question}
                    </h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {question.options.map((option, optionIndex) => (
                        <label
                          key={optionIndex}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '10px 12px',
                            backgroundColor: quizAnswers[question.id] === optionIndex ? '#f0f9ff' : '#f8fafc',
                            border: `2px solid ${quizAnswers[question.id] === optionIndex ? '#3b82f6' : '#e2e8f0'}`,
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            color: '#374151',
                            fontWeight: '500',
                  transition: 'all 0.2s ease'
                }}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            checked={quizAnswers[question.id] === optionIndex}
                            onChange={() => handleQuizAnswer(question.id, optionIndex)}
                            style={{ 
                              marginRight: '10px',
                              accentColor: '#3b82f6'
                            }}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                
                <div style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  marginTop: '20px',
                  justifyContent: 'center'
                }}>
                  <button
                    onClick={submitQuiz}
                    disabled={Object.keys(quizAnswers).length < quizQuestions.length}
                    style={{
                      padding: '12px 24px',
                      background: Object.keys(quizAnswers).length < quizQuestions.length ? '#9ca3af' : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: Object.keys(quizAnswers).length < quizQuestions.length ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      fontWeight: '600',
                      boxShadow: Object.keys(quizAnswers).length < quizQuestions.length ? 'none' : '0 2px 4px rgba(59, 130, 246, 0.3)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    📝 Complete Quiz
                  </button>
                  <button
                    onClick={resetQuiz}
                    style={{
                      padding: '12px 24px',
                      background: '#f3f4f6',
                      color: '#374151',
                      border: '2px solid #e2e8f0',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '600',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    🔄 Reset
              </button>
            </div>
              </div>
            ) : (
              <div>
                {/* Quiz Results Header */}
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
                    fontSize: '48px', 
                    marginBottom: '16px',
                    color: quizScore >= 80 ? '#10b981' : quizScore >= 60 ? '#f59e0b' : '#ef4444'
                  }}>
                    {quizScore >= 80 ? '🎉' : quizScore >= 60 ? '👍' : '📚'}
                  </div>
                  <h3 style={{ 
                    margin: '0 0 8px 0', 
                    color: '#1e293b', 
                    fontSize: '24px',
                    fontWeight: '700'
                  }}>
                    Quiz Completed!
                  </h3>
                  <p style={{ 
                    margin: '0 0 20px 0', 
                    color: '#64748b', 
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    Your Score: <span style={{ 
                      color: quizScore >= 80 ? '#10b981' : quizScore >= 60 ? '#f59e0b' : '#ef4444',
                      fontSize: '20px'
                    }}>{quizScore}%</span>
                  </p>
                </div>

                {/* Detailed Results */}
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ 
                    margin: '0 0 16px 0', 
                    color: '#1e293b', 
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    📊 Detailed Results
                  </h4>
                  {quizQuestions.map((question, index) => {
                    const userAnswer = quizAnswers[question.id];
                    const isCorrect = userAnswer === question.correctAnswer;
                    
                    return (
                      <div key={question.id} style={{ 
                        marginBottom: '16px',
                        padding: '16px',
                        backgroundColor: isCorrect ? '#f0fdf4' : '#fef2f2',
                        border: `2px solid ${isCorrect ? '#10b981' : '#ef4444'}`,
                        borderRadius: '8px'
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          marginBottom: '8px'
                        }}>
                          <span style={{ 
                            fontSize: '18px',
                            color: isCorrect ? '#10b981' : '#ef4444'
                          }}>
                            {isCorrect ? '✅' : '❌'}
                          </span>
                          <span style={{ 
                            fontWeight: '600',
                            color: '#1e293b',
                            fontSize: '14px'
                          }}>
                            Question {index + 1}
                          </span>
                        </div>
                        
                        <p style={{ 
                          margin: '0 0 8px 0', 
                          color: '#374151', 
              fontSize: '13px',
                          fontWeight: '500'
                        }}>
                          {question.question}
                        </p>
                        
                        <div style={{ marginBottom: '8px' }}>
                          <p style={{ 
                            margin: '0 0 4px 0', 
                            color: '#6b7280', 
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            Your Answer:
                          </p>
                          <p style={{ 
                            margin: '0 0 8px 0', 
                            color: isCorrect ? '#10b981' : '#ef4444', 
                            fontSize: '12px',
                            fontWeight: '500',
                            padding: '4px 8px',
                            backgroundColor: isCorrect ? '#dcfce7' : '#fee2e2',
                            borderRadius: '4px',
                            display: 'inline-block'
                          }}>
                            {userAnswer !== undefined ? question.options[userAnswer] : 'No answer given'}
                          </p>
                        </div>
                        
                        {!isCorrect && (
                          <div style={{ marginBottom: '8px' }}>
                            <p style={{ 
                              margin: '0 0 4px 0', 
                              color: '#6b7280', 
                              fontSize: '12px',
                              fontWeight: '600'
                            }}>
                              Correct Answer:
                            </p>
                            <p style={{ 
                              margin: '0 0 8px 0', 
                              color: '#10b981', 
                              fontSize: '12px',
                              fontWeight: '500',
                              padding: '4px 8px',
                              backgroundColor: '#dcfce7',
                              borderRadius: '4px',
                              display: 'inline-block'
                            }}>
                              {question.options[question.correctAnswer]}
                            </p>
                          </div>
                        )}
                        
                        <div>
                          <p style={{ 
                            margin: '0 0 4px 0', 
                            color: '#6b7280', 
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            Explanation:
                          </p>
                          <p style={{ 
                            margin: '0', 
              color: '#374151',
                            fontSize: '12px',
                            lineHeight: '1.4'
                          }}>
                            {question.explanation}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  justifyContent: 'center'
                }}>
                  <button
                    onClick={resetQuiz}
                    style={{
                      padding: '12px 24px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '600',
                      boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)'
                    }}
                  >
                    🔄 Try Again
                  </button>
                  <button
                    onClick={closeQuiz}
                    style={{
                      padding: '12px 24px',
                      background: '#f3f4f6',
              color: '#374151',
                      border: '2px solid #e2e8f0',
              borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}
                  >
                    ✅ Done
                  </button>
            </div>
              </div>
            )}
          </div>
        )}

        {/* AI Suggestions */}
        {(() => {
          console.log('🔍 Rendering suggestions section check:', { suggestionsLength: suggestions.length, suggestions });
          return true; // Always show suggestions section for debugging
        })() && (
          <div style={{ 
            marginBottom: '20px',
            padding: '20px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '16px'
          }}>
            <h4 style={{ 
                margin: '0', 
              color: '#1e293b', 
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
                <span>🔍</span> Topic-Related Search Suggestions
            </h4>
              {suggestions.length > 0 && (
                <button
                  onClick={() => {
                    console.log('🔍 Clearing suggestions');
                    setSuggestions([]);
                  }}
                  style={{
                    padding: '4px 8px',
                    background: '#f3f4f6',
                    color: '#6b7280',
                    border: '1px solid #e2e8f0',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '10px',
                    fontWeight: '500'
                  }}
                >
                  ✕ Clear
                </button>
              )}
            </div>
            {(() => {
              console.log('🔍 Suggestions check:', { suggestionsLength: suggestions.length, suggestions });
              return suggestions.length === 0;
            })() ? (
              <div style={{
                padding: '16px',
                textAlign: 'center',
                color: '#6b7280',
                fontSize: '13px'
              }}>
                <div style={{ marginBottom: '12px', fontStyle: 'italic' }}>
                  No suggestions created yet.
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <button
                    onClick={async () => {
                      if (currentTab) {
                        console.log('🔍 Manual suggestions generation triggered');
                        await generateAIContent(currentTab);
                      } else {
                        console.log('❌ No current tab for suggestions generation');
                        setError('Page content required to create suggestions');
                        setTimeout(() => setError(''), 3000);
                      }
                    }}
                    style={{
                      padding: '8px 16px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600',
                      boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)'
                    }}
                  >
                    💡 Create Suggestions
                  </button>
                  <button
                    onClick={() => {
                      console.log('🔍 Test suggestions triggered');
                      const testSuggestions = [
                        'JavaScript temel kavramlar',
                        'HTML5 semantik etiketler',
                        'CSS Flexbox vs Grid',
                        'React hooks kullanımı',
                        'Node.js backend geliştirme',
                        'MongoDB veritabanı yönetimi'
                      ];
                      setSuggestions(testSuggestions);
                      console.log('🔍 Test suggestions set:', testSuggestions);
                    }}
                    style={{
                      padding: '8px 16px',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600',
                      boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)'
                    }}
                  >
                    🧪 Test Suggestions
                  </button>
                </div>
              </div>
            ) : (
              suggestions.map((suggestion, index) => {
                console.log('🔍 Rendering suggestion:', index, suggestion);
                return (
              <div
                key={index}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('🔍 Suggestion clicked:', suggestion);
                  console.log('🔍 Click event:', e);
                  openSuggestion(suggestion);
                }}
                style={{
                  padding: '12px',
                  marginBottom: '8px',
                  backgroundColor: '#f8fafc',
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: '#374151',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                  MozUserSelect: 'none',
                  msUserSelect: 'none'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f9ff';
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 12px rgba(59, 130, 246, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f8fafc';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(59, 130, 246, 0.1)';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 12px rgba(59, 130, 246, 0.2)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '16px' }}>🔍</span>
                  <span style={{ flex: 1 }}>{suggestion}</span>
                  <span style={{ 
                    fontSize: '12px', 
                    color: '#6b7280',
                    opacity: 0.7
                  }}>
                    Click →
                  </span>
                </div>
              </div>
                );
              })
            )}
          </div>
        )}

        {/* Learning Profile */}
        {learningProfile && (
          <div style={{ 
            padding: '20px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <h4 style={{ 
              margin: '0 0 16px 0', 
              color: '#1e293b', 
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>📊</span> Learning Profile
            </h4>
            <div style={{ 
              fontSize: '12px', 
              color: '#64748b',
              display: 'grid',
              gap: '8px'
            }}>
              {Object.entries(learningProfile.styles || {}).map(([style, count]) => (
                <div key={style} style={{ 
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0'
                }}>
                  <span style={{ fontWeight: '500', textTransform: 'capitalize' }}>{style}</span>
                  <span style={{ 
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}>
                    {String(count)} times
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            color: 'white',
            padding: '16px 24px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 8px 24px rgba(59, 130, 246, 0.4)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <div style={{
              width: '20px',
              height: '20px',
              border: '2px solid rgba(255,255,255,0.3)',
              borderTop: '2px solid white',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            🤖 AI Processing...
          </div>
        )}
      </div>
    </div>
    </>
  );
}
// AI Logic End
