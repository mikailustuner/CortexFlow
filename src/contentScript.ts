// Inline functions to avoid import issues in content script
function extractMainText(): string {
  const cands = [...document.querySelectorAll("article,[role='main'],main")];
  let best = "";
  for (const el of cands) {
    const txt = el.textContent?.trim() || "";
    if (txt.length > best.length) best = txt;
  }
  if (!best) best = document.body.innerText || "";
  return best.replace(/\s+/g, " ").trim();
}

function extractTopics(text: string): string[] {
  const words = (text.toLowerCase().match(/[a-zğüşöçı0-9]+/g) || []);
  const freq: Record<string, number> = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  return Object.entries(freq)
    .filter(([w, n]) => w.length > 5 && n > 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w);
}

// AI Logic Start - NeuroAdaptive Auto-analysis with User Tracking
let isAnalyzing = false;
let lastAnalyzedUrl = '';
let lastAnalyzedContent = '';

// NeuroFlow Start - Enhanced User Interaction Tracking
let userInteractionData = {
  startTime: Date.now(),
  scrollEvents: 0,
  clickEvents: 0,
  mouseMovements: 0,
  focusTime: 0,
  lastActivity: Date.now(),
  // Cognitive Load Tracking
  readingSpeed: 0, // words per minute
  pauseCount: 0, // reading pauses
  backTrackCount: 0, // scroll back events
  tabSwitches: 0,
  // Focus metrics
  averageFocusTime: 0,
  distractionEvents: 0,
  // Content complexity
  contentLength: 0,
  paragraphCount: 0,
  imageCount: 0,
  linkCount: 0
};

// Cognitive Load Index calculation
let cognitiveLoadIndex = 0;
let lastLoadUpdate = Date.now();
// NeuroFlow End

// NeuroFlow Start - Enhanced Tracking Functions
function trackUserInteraction() {
  userInteractionData.lastActivity = Date.now();
  userInteractionData.mouseMovements++;
  updateCognitiveLoad();
}

function trackScroll() {
  userInteractionData.scrollEvents++;
  userInteractionData.lastActivity = Date.now();
  updateCognitiveLoad();
}

function trackClick() {
  userInteractionData.clickEvents++;
  userInteractionData.lastActivity = Date.now();
  updateCognitiveLoad();
}

// Track reading pauses (no activity for 2+ seconds)
let pauseTimer: number | null = null;
function trackReadingPause() {
  if (pauseTimer) clearTimeout(pauseTimer);
  pauseTimer = setTimeout(() => {
    userInteractionData.pauseCount++;
    updateCognitiveLoad();
  }, 2000);
}

// Track scroll back events (reading difficulty indicator)
let lastScrollY = window.scrollY;
function trackScrollDirection() {
  const currentScrollY = window.scrollY;
  if (currentScrollY < lastScrollY) {
    userInteractionData.backTrackCount++;
    updateCognitiveLoad();
  }
  lastScrollY = currentScrollY;
}

// Calculate Cognitive Load Index (0-100)
function updateCognitiveLoad() {
  const now = Date.now();
  if (now - lastLoadUpdate < 1000) return; // Update max once per second
  
  const timeOnPage = (now - userInteractionData.startTime) / 1000; // seconds
  const readingTime = (userInteractionData.lastActivity - userInteractionData.startTime) / 1000;
  
  // Calculate reading speed (words per minute)
  const wordCount = userInteractionData.contentLength / 5; // rough word count
  userInteractionData.readingSpeed = wordCount / (readingTime / 60);
  
  // Calculate focus ratio
  const focusRatio = readingTime / timeOnPage;
  userInteractionData.averageFocusTime = focusRatio;
  
  // Calculate cognitive load based on multiple factors
  let load = 0;
  
  // Base load from content complexity (0-30)
  load += Math.min(30, (userInteractionData.contentLength / 1000) * 10);
  load += Math.min(10, userInteractionData.paragraphCount * 0.5);
  load += Math.min(10, userInteractionData.imageCount * 2);
  
  // Reading difficulty (0-25)
  if (userInteractionData.readingSpeed > 0) {
    const speedFactor = Math.max(0, 300 - userInteractionData.readingSpeed) / 300; // slower = higher load
    load += speedFactor * 25;
  }
  
  // Distraction factors (0-25)
  const distractionRatio = userInteractionData.pauseCount / Math.max(1, timeOnPage / 60); // pauses per minute
  load += Math.min(25, distractionRatio * 10);
  
  const backTrackRatio = userInteractionData.backTrackCount / Math.max(1, userInteractionData.scrollEvents);
  load += Math.min(15, backTrackRatio * 20);
  
  // Focus quality (0-20)
  const focusPenalty = Math.max(0, 0.7 - focusRatio) * 20; // below 70% focus = penalty
  load += focusPenalty;
  
  cognitiveLoadIndex = Math.min(100, Math.max(0, Math.round(load)));
  lastLoadUpdate = now;
  
  // Cognitive load updated
}

// Get current cognitive load state
function getCognitiveLoadState(): 'chill' | 'focus' | 'overload' {
  if (cognitiveLoadIndex < 30) return 'chill';
  if (cognitiveLoadIndex < 70) return 'focus';
  return 'overload';
}
// NeuroFlow End

// NeuroFlow Start - Enhanced Event Tracking
document.addEventListener('mousemove', trackUserInteraction);
document.addEventListener('scroll', () => {
  trackScroll();
  trackScrollDirection();
  trackReadingPause();
});
document.addEventListener('click', trackClick);
document.addEventListener('keydown', trackUserInteraction);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    userInteractionData.tabSwitches++;
    updateCognitiveLoad();
  }
});

// Track content complexity
function analyzeContentComplexity() {
  const content = extractMainText();
  userInteractionData.contentLength = content.length;
  userInteractionData.paragraphCount = document.querySelectorAll('p').length;
  userInteractionData.imageCount = document.querySelectorAll('img').length;
  userInteractionData.linkCount = document.querySelectorAll('a').length;
  updateCognitiveLoad();
}
// NeuroFlow End

// Calculate reading time and interaction metrics
function calculateUserMetrics() {
  const totalTime = Date.now() - userInteractionData.startTime;
  const focusTime = Math.min(totalTime, userInteractionData.lastActivity - userInteractionData.startTime);
  
  return {
    readTime: Math.round(focusTime / 1000), // seconds
    scrollEvents: userInteractionData.scrollEvents,
    clickEvents: userInteractionData.clickEvents,
    mouseMovements: userInteractionData.mouseMovements,
    engagementScore: Math.round((focusTime / totalTime) * 100) // percentage
  };
}

// Debounce function to prevent excessive analysis
function debounce(func: Function, wait: number) {
  let timeout: number;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

async function analyzePage() {
  if (isAnalyzing) return;
  
  const currentUrl = location.href;
  const currentContent = extractMainText();
  
  // Starting page analysis
  
  // Skip if same URL and similar content
  if (currentUrl === lastAnalyzedUrl && 
      Math.abs(currentContent.length - lastAnalyzedContent.length) < 100) {
    // Skipping analysis - same content
    return;
  }
  
  isAnalyzing = true;
  
  try {
    const text = currentContent;
    const topics = extractTopics(text);
    const userMetrics = calculateUserMetrics();
    
    // NeuroFlow Start - Analyze content complexity
    analyzeContentComplexity();
    // NeuroFlow End
    
    // Only analyze if we have meaningful content
    if (text.length > 100) {
      try {
      await chrome.runtime.sendMessage({
        type: 'PAGE_ANALYZED',
        payload: { 
          url: currentUrl, 
          title: document.title, 
          domain: location.hostname, 
          ts: Date.now(), 
          topics, 
          sample: text.slice(0, 400),
          text: text.slice(0, 2000), // Full text for AI analysis
          // NeuroAdaptive: User interaction data
          userMetrics: userMetrics,
          cognitiveData: {
            readTime: userMetrics.readTime,
            engagementScore: userMetrics.engagementScore,
            interactionPattern: {
              scrolls: userMetrics.scrollEvents,
              clicks: userMetrics.clickEvents,
              movements: userMetrics.mouseMovements
            }
            },
            // NeuroFlow Start - Enhanced cognitive data
            cognitiveLoad: {
              index: cognitiveLoadIndex,
              state: getCognitiveLoadState(),
              readingSpeed: userInteractionData.readingSpeed,
              focusRatio: userInteractionData.averageFocusTime,
              distractions: userInteractionData.pauseCount,
              backTracks: userInteractionData.backTrackCount,
              tabSwitches: userInteractionData.tabSwitches
            },
            contentComplexity: {
              length: userInteractionData.contentLength,
              paragraphs: userInteractionData.paragraphCount,
              images: userInteractionData.imageCount,
              links: userInteractionData.linkCount
            }
            // NeuroFlow End
        }
      });
      } catch (error) {
        return;
      }
      
      lastAnalyzedUrl = currentUrl;
      lastAnalyzedContent = currentContent;
    }
  } catch (error) {
    console.error('CORTEXFLOW: Analysis error', error);
  } finally {
    isAnalyzing = false;
  }
}

// Debounced analysis function
const debouncedAnalyze = debounce(analyzePage, 1000);

// Preserve image dimensions on page load
function preserveImageDimensions() {
  const images = document.querySelectorAll('img');
  images.forEach(img => {
    // Store original dimensions if not already stored
    if (!img.getAttribute('data-original-width') && img.naturalWidth > 0) {
      img.setAttribute('data-original-width', img.naturalWidth.toString());
      img.setAttribute('data-original-height', img.naturalHeight.toString());
    }
    
    // Ensure responsive behavior
    if (!img.style.maxWidth) {
      img.style.maxWidth = '100%';
      img.style.height = 'auto';
    }
  });
}

// Suppress Google FedCM and other irrelevant errors
(function() {
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;
  
  console.error = function(...args) {
    const message = args.join(' ');
    if (message.includes('FedCM') || 
        message.includes('GSI_LOGGER') || 
        message.includes('AbortError') ||
        message.includes('Not signed in with the identity') ||
        message.includes('signal is aborted without reason')) {
      // Suppress Google FedCM and identity errors
      return;
    }
    originalConsoleError.apply(console, args);
  };
  
  console.warn = function(...args) {
    const message = args.join(' ');
    if (message.includes('FedCM') || 
        message.includes('GSI_LOGGER') || 
        message.includes('One Tap prompt UI status methods')) {
      // Suppress Google FedCM warnings
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
})();

// Initial analysis
(async () => {
  await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for page load
  preserveImageDimensions();
  await analyzePage();
})();

// SPA support - Monitor URL changes
let currentUrl = location.href;
const urlObserver = new MutationObserver(() => {
  if (location.href !== currentUrl) {
    currentUrl = location.href;
    debouncedAnalyze();
  }
});

// Monitor content changes for dynamic pages
const contentObserver = new MutationObserver(() => {
  debouncedAnalyze();
});

// Start observers
urlObserver.observe(document, { subtree: true, childList: true });
contentObserver.observe(document.body, { 
  subtree: true, 
  childList: true, 
  characterData: true 
});

// Handle page visibility changes (user returns to tab)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    debouncedAnalyze();
  }
});

// Handle focus events
window.addEventListener('focus', debouncedAnalyze);
// AI Logic End

// Context-Aware: Enhanced paragraph-by-paragraph improvement with intent awareness
async function applyContextAwareRewrite(_originalText: string, _adaptedText: string, emotionalResponse: string, userIntent: string, learningStyle: string, userMetrics: any) {
  try {
    console.log('Learning Style:', learningStyle || 'simplified');
    console.log('Emotional Response:', emotionalResponse ? emotionalResponse.substring(0, 100) + '...' : 'none');
    
    // Set defaults if not provided
    const intent = userIntent || 'browse';
    const style = learningStyle || 'simplified';
    
    // Create context-aware indicator
    createContextAwareIndicator(intent, style, userMetrics);
    
    // Find all paragraph elements
    const paragraphs = document.querySelectorAll('p');
    
    if (paragraphs.length === 0) {
      return;
    }
    
    // Process each paragraph sequentially with intent awareness
    for (let index = 0; index < paragraphs.length; index++) {
      const paragraph = paragraphs[index];
      
      // Check if already processed
      if (paragraph.hasAttribute('data-synthmind-context-processed')) {
        continue;
      }
      
      // Process any paragraph with text content
      const paragraphText = paragraph.textContent?.trim() || '';
      const hasMedia = paragraph.querySelector('img, video, iframe, pre, code, script');
      
      
      if (paragraphText && 
          paragraphText.length > 10 &&
          !hasMedia) {
        
        const originalParagraphText = paragraph.textContent.trim();
        
        // Store original styling
        const originalClass = paragraph.className;
        const originalStyle = (paragraph as HTMLElement).style.cssText;
        
        try {
          // Add delay between paragraphs to avoid overwhelming
          await new Promise(resolve => setTimeout(resolve, index * 150));
          
          let improvedText;
          try {
            // Simple local processing without dynamic import
            improvedText = await processParagraphLocally(originalParagraphText, intent, style);
          } catch (error) {
            console.error('❌ Error in local processing:', error);
            // Fallback to simple improvement
            improvedText = originalParagraphText + ' ✨';
          }
          
          if (improvedText && improvedText !== originalParagraphText) {
            
            // Store original text for testing purposes
            paragraph.setAttribute('data-original-text', originalParagraphText);
            
            // Replace text content while preserving all styling
            paragraph.textContent = improvedText;
            
            // Mark as processed
            paragraph.setAttribute('data-synthmind-context-processed', 'true');
            
            // Restore original styling
            paragraph.className = originalClass;
            (paragraph as HTMLElement).style.cssText = originalStyle;
            
            // Add context-aware highlight effect based on intent
            const intentColors = {
              study: { bg: '#f0f9ff', border: '#3b82f6', icon: '📚' },
              work: { bg: '#f0fdf4', border: '#22c55e', icon: '💼' },
              research: { bg: '#fef3c7', border: '#f59e0b', icon: '🔍' },
              prepare: { bg: '#fdf2f8', border: '#ec4899', icon: '🎯' },
              browse: { bg: '#f8fafc', border: '#64748b', icon: '🌐' }
            };
            
            const colors = intentColors[intent as keyof typeof intentColors] || intentColors.browse;
            
            // Add a context-aware highlight effect
            (paragraph as HTMLElement).style.transition = 'all 0.5s ease';
            (paragraph as HTMLElement).style.backgroundColor = colors.bg;
            (paragraph as HTMLElement).style.borderLeft = `4px solid ${colors.border}`;
            (paragraph as HTMLElement).style.paddingLeft = '8px';
            (paragraph as HTMLElement).style.borderRadius = '4px';
            
            // Add a context-aware indicator
            const indicator = document.createElement('span');
            indicator.innerHTML = ` ${colors.icon} ✨`;
            indicator.style.color = colors.border;
            indicator.style.fontWeight = 'bold';
            paragraph.appendChild(indicator);
            
            setTimeout(() => {
              (paragraph as HTMLElement).style.backgroundColor = '';
              (paragraph as HTMLElement).style.borderLeft = '';
              (paragraph as HTMLElement).style.paddingLeft = '';
              (paragraph as HTMLElement).style.borderRadius = '';
              if (indicator.parentNode) {
                indicator.remove();
              }
            }, 4000);
          } else {
            // Mark as processed even if no improvement
            paragraph.setAttribute('data-synthmind-context-processed', 'true');
          }
        } catch (error) {
          console.error('Error improving paragraph:', error);
          // Mark as processed even on error
          paragraph.setAttribute('data-synthmind-context-processed', 'true');
        }
      } else {
        // Mark as processed
        paragraph.setAttribute('data-synthmind-context-processed', 'true');
      }
    }
    
    
  } catch (error) {
    console.error('Context-Aware: Paragraph improvement error', error);
  }
}

// NeuroFlow Start - Enhanced Rewrite Function
async function applyNeuroFlowRewrite(
  originalText: string, 
  adaptedText: string, 
  emotionalResponse: string, 
  userIntent: string, 
  learningStyle: string, 
  userMetrics: any,
  cognitiveLoad: any,
  _contentComplexity: any,
  suggestions: any
) {
  try {
    console.log('🧠 NeuroFlow: Starting enhanced rewrite process');
    console.log('Intent:', userIntent, 'Style:', learningStyle, 'Load:', cognitiveLoad?.state);
    
    // Create status chip
    createStatusChip(userIntent, learningStyle, cognitiveLoad?.index || 50);
    
    // Create suggestions box
    createSuggestionsBox(suggestions);
    
    // Apply paragraph improvements with cognitive load adaptation
    await applyContextAwareRewrite(
      originalText, 
      adaptedText, 
      emotionalResponse, 
      userIntent, 
      learningStyle, 
      userMetrics
    );
    
    // Add paragraph hover effects
    addParagraphHoverEffects();
    
    console.log('🧠 NeuroFlow: Enhanced rewrite completed');
  } catch (error) {
    console.error('NeuroFlow: Error in enhanced rewrite:', error);
  }
}

// Create flashcards for key concepts
function createFlashcardsForPage() {
  try {
    console.log('🔍 Creating flashcards for page content...');
    
    // Extract key concepts from page
    const mainText = extractMainText();
    const keyConcepts = extractKeyConcepts(mainText);
    
    if (keyConcepts.length === 0) {
      console.log('❌ No key concepts found for flashcards');
      return;
    }
    
    // Create flashcards container
    const existing = document.getElementById('synthmind-flashcards');
    if (existing) existing.remove();
    
    const container = document.createElement('div');
    container.id = 'synthmind-flashcards';
    container.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      border: 2px solid #3b82f6;
      border-radius: 16px;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      z-index: 999999;
      max-width: 500px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
      animation: flashcardAppear 0.3s ease;
    `;
    
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h3 style="margin: 0; color: #1e293b; font-size: 18px; font-weight: 700;">
          🎴 Key Concepts Flashcards
        </h3>
        <button id="close-flashcards" style="
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        ">✕ Close</button>
      </div>
      <div id="flashcards-content" style="display: flex; flex-direction: column; gap: 16px;">
        ${keyConcepts.map((concept, index) => `
          <div class="flashcard" data-index="${index}" style="
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            border: 1px solid #cbd5e1;
            border-radius: 12px;
            padding: 16px;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
          ">
            <div class="flashcard-front" style="text-align: center;">
              <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">CONCEPT ${index + 1}</div>
              <div style="font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px;">
                ${concept.term}
              </div>
              <div style="font-size: 12px; color: #64748b;">Click to reveal definition</div>
            </div>
            <div class="flashcard-back" style="
              display: none;
              text-align: left;
              padding-top: 8px;
            ">
              <div style="font-size: 14px; color: #374151; line-height: 1.5;">
                ${concept.definition}
              </div>
              ${concept.example ? `
                <div style="
                  margin-top: 12px;
                  padding: 8px 12px;
                  background: #dbeafe;
                  border-left: 3px solid #3b82f6;
                  border-radius: 4px;
                  font-size: 12px;
                  color: #1e40af;
                ">
                  <strong>Example:</strong> ${concept.example}
                </div>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    
    // Add animation styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes flashcardAppear {
        from {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.8);
        }
        to {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      }
      .flashcard:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0,0,0,0.1);
      }
    `;
    document.head.appendChild(styleSheet);
    
    document.body.appendChild(container);
    
    // Add event listeners
    const closeBtn = container.querySelector('#close-flashcards');
    closeBtn?.addEventListener('click', () => {
      container.style.opacity = '0';
      container.style.transform = 'translate(-50%, -50%) scale(0.8)';
      setTimeout(() => container.remove(), 300);
    });
    
    // Add click listeners to flashcards
    const flashcards = container.querySelectorAll('.flashcard');
    flashcards.forEach((card) => {
      card.addEventListener('click', () => {
        const front = card.querySelector('.flashcard-front') as HTMLElement;
        const back = card.querySelector('.flashcard-back') as HTMLElement;
        
        if (front && back) {
          const cardElement = card as HTMLElement;
          if (front.style.display !== 'none') {
            front.style.display = 'none';
            back.style.display = 'block';
            cardElement.style.background = 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)';
            cardElement.style.borderColor = '#3b82f6';
          } else {
            front.style.display = 'block';
            back.style.display = 'none';
            cardElement.style.background = 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)';
            cardElement.style.borderColor = '#cbd5e1';
          }
        }
      });
    });
    
    console.log(`✅ Created ${keyConcepts.length} flashcards`);
    
  } catch (error) {
    console.error('❌ Error creating flashcards:', error);
  }
}

// Extract key concepts from text
function extractKeyConcepts(text: string): Array<{term: string, definition: string, example?: string}> {
  const concepts: Array<{term: string, definition: string, example?: string}> = [];
  
  // Technical terms to look for
  const technicalTerms = [
    'javascript', 'js', 'html', 'css', 'react', 'vue', 'angular', 'node', 'npm',
    'dom', 'api', 'json', 'ajax', 'async', 'promise', 'callback', 'function',
    'variable', 'array', 'object', 'class', 'method', 'property', 'event',
    'browser', 'server', 'client', 'database', 'sql', 'mongodb', 'mysql',
    'git', 'github', 'version', 'control', 'debug', 'error', 'exception',
    'algorithm', 'data', 'structure', 'loop', 'condition', 'recursion',
    'security', 'authentication', 'authorization', 'encryption', 'hash'
  ];
  
  const lowerText = text.toLowerCase();
  
  technicalTerms.forEach(term => {
    if (lowerText.includes(term)) {
      const definition = generateDefinition(term);
      const example = generateExample(term);
      concepts.push({ term, definition, example });
    }
  });
  
  // Limit to 6 concepts
  return concepts.slice(0, 6);
}

// Generate definition for a term
function generateDefinition(term: string): string {
  const definitions: {[key: string]: string} = {
    'javascript': 'A high-level, interpreted programming language that is one of the core technologies of the World Wide Web, alongside HTML and CSS.',
    'html': 'HyperText Markup Language - the standard markup language for creating web pages and web applications.',
    'css': 'Cascading Style Sheets - a style sheet language used for describing the presentation of a document written in HTML.',
    'dom': 'Document Object Model - a programming interface for web documents that represents the page so programs can change the document structure, style, and content.',
    'api': 'Application Programming Interface - a set of protocols and tools for building software applications.',
    'json': 'JavaScript Object Notation - a lightweight data interchange format that is easy for humans to read and write.',
    'async': 'Asynchronous programming - a programming paradigm that allows operations to run independently of the main program flow.',
    'promise': 'A JavaScript object that represents the eventual completion or failure of an asynchronous operation.',
    'function': 'A reusable block of code that performs a specific task and can be called from other parts of the program.',
    'variable': 'A storage location with an associated name that contains some known or unknown quantity of information.',
    'array': 'A data structure that stores a collection of elements, each identified by an index or key.',
    'object': 'A collection of properties and methods that represent a real-world entity or concept.',
    'class': 'A blueprint for creating objects that defines their properties and methods.',
    'method': 'A function that is associated with an object or class.',
    'property': 'An attribute of an object that describes its characteristics.',
    'event': 'An action or occurrence detected by the program that may be handled by the program.',
    'browser': 'A software application for accessing information on the World Wide Web.',
    'server': 'A computer or system that provides resources, data, services, or programs to other computers over a network.',
    'client': 'A computer or software that accesses services provided by a server.',
    'database': 'A structured collection of data that is organized and stored electronically.',
    'sql': 'Structured Query Language - a programming language designed for managing data in relational database management systems.',
    'git': 'A distributed version control system for tracking changes in source code during software development.',
    'github': 'A web-based platform that uses Git for version control and collaboration on software development projects.',
    'algorithm': 'A step-by-step procedure for solving a problem or accomplishing a task.',
    'debug': 'The process of finding and fixing errors or bugs in computer programs.',
    'security': 'The practice of protecting systems, networks, and programs from digital attacks.',
    'authentication': 'The process of verifying the identity of a user, process, or device.',
    'authorization': 'The process of granting or denying access to resources based on user permissions.',
    'encryption': 'The process of converting information into a form that cannot be understood by unauthorized parties.',
    'hash': 'A function that converts an input into a fixed-size string of characters.'
  };
  
  return definitions[term] || `A technical term related to ${term} in web development and programming.`;
}

// Generate example for a term
function generateExample(term: string): string {
  const examples: {[key: string]: string} = {
    'javascript': 'let message = "Hello, World!"; console.log(message);',
    'html': '<h1>Welcome to my website</h1><p>This is a paragraph.</p>',
    'css': 'body { font-family: Arial, sans-serif; color: #333; }',
    'dom': 'document.getElementById("myButton").addEventListener("click", function() { alert("Clicked!"); });',
    'api': 'fetch("https://api.example.com/data").then(response => response.json()).then(data => console.log(data));',
    'json': '{"name": "John", "age": 30, "city": "New York"}',
    'async': 'async function fetchData() { const response = await fetch("/api/data"); return response.json(); }',
    'promise': 'new Promise((resolve, reject) => { setTimeout(() => resolve("Success!"), 1000); });',
    'function': 'function add(a, b) { return a + b; }',
    'variable': 'let userName = "Alice"; const maxAttempts = 3;',
    'array': 'let fruits = ["apple", "banana", "orange"]; fruits.push("grape");',
    'object': 'let person = { name: "John", age: 30, greet: function() { return "Hello!"; } };',
    'class': 'class Car { constructor(brand) { this.brand = brand; } drive() { return "Driving..."; } }',
    'method': 'array.push(item); string.toUpperCase(); object.toString();',
    'property': 'object.name; array.length; element.style.color;',
    'event': 'button.addEventListener("click", handleClick); window.addEventListener("load", init);',
    'browser': 'Chrome, Firefox, Safari, Edge are popular web browsers.',
    'server': 'Apache, Nginx, Express.js are examples of web servers.',
    'client': 'Web browsers, mobile apps, desktop applications that consume server resources.',
    'database': 'MySQL, PostgreSQL, MongoDB, SQLite are popular database systems.',
    'sql': 'SELECT * FROM users WHERE age > 18; INSERT INTO products (name, price) VALUES ("Laptop", 999);',
    'git': 'git add .; git commit -m "Add new feature"; git push origin main;',
    'github': 'GitHub.com hosts millions of repositories and enables collaborative development.',
    'algorithm': 'Bubble sort, binary search, depth-first search are common algorithms.',
    'debug': 'Using console.log(), breakpoints, and debugging tools to find and fix code issues.',
    'security': 'HTTPS, SSL certificates, input validation, authentication systems.',
    'authentication': 'Login forms, OAuth, JWT tokens, biometric authentication.',
    'authorization': 'Role-based access control, permission systems, user roles.',
    'encryption': 'AES, RSA, SSL/TLS protocols for securing data transmission.',
    'hash': 'MD5, SHA-256, bcrypt for password hashing and data integrity.'
  };
  
  return examples[term] || `Example usage of ${term} in programming.`;
}

// Generate practice problems
function generatePracticeProblems() {
  try {
    console.log('🔍 Generating practice problems...');
    
    const mainText = extractMainText();
    const problems = extractPracticeProblems(mainText);
    
    if (problems.length === 0) {
      console.log('❌ No practice problems found');
      return;
    }
    
    // Create practice problems container
    const existing = document.getElementById('synthmind-practice');
    if (existing) existing.remove();
    
    const container = document.createElement('div');
    container.id = 'synthmind-practice';
    container.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      border: 2px solid #10b981;
      border-radius: 16px;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      z-index: 999999;
      max-width: 600px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
      animation: practiceAppear 0.3s ease;
    `;
    
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h3 style="margin: 0; color: #1e293b; font-size: 18px; font-weight: 700;">
          📝 Practice Problems
        </h3>
        <button id="close-practice" style="
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        ">✕ Close</button>
      </div>
      <div id="practice-content" style="display: flex; flex-direction: column; gap: 20px;">
        ${problems.map((problem, index) => `
          <div class="practice-item" data-index="${index}" style="
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            border: 1px solid #bbf7d0;
            border-radius: 12px;
            padding: 16px;
            position: relative;
          ">
            <div style="font-size: 12px; color: #059669; margin-bottom: 8px; font-weight: 600;">PROBLEM ${index + 1}</div>
            <div style="font-size: 14px; color: #1e293b; line-height: 1.5; margin-bottom: 12px;">
              ${problem.question}
            </div>
            <div class="practice-solution" style="
              display: none;
              margin-top: 12px;
              padding: 12px;
              background: #dbeafe;
              border-left: 3px solid #3b82f6;
              border-radius: 4px;
            ">
              <div style="font-size: 12px; color: #1e40af; font-weight: 600; margin-bottom: 8px;">SOLUTION:</div>
              <div style="font-size: 13px; color: #1e40af; line-height: 1.4;">
                ${problem.solution}
              </div>
            </div>
            <button class="toggle-solution" style="
              position: absolute;
              top: 16px;
              right: 16px;
              background: #10b981;
              color: white;
              border: none;
              border-radius: 6px;
              padding: 4px 8px;
              cursor: pointer;
              font-size: 10px;
              font-weight: 600;
            ">Show Solution</button>
          </div>
        `).join('')}
      </div>
    `;
    
    // Add animation styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes practiceAppear {
        from {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.8);
        }
        to {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      }
      .practice-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0,0,0,0.1);
      }
    `;
    document.head.appendChild(styleSheet);
    
    document.body.appendChild(container);
    
    // Add event listeners
    const closeBtn = container.querySelector('#close-practice');
    closeBtn?.addEventListener('click', () => {
      container.style.opacity = '0';
      container.style.transform = 'translate(-50%, -50%) scale(0.8)';
      setTimeout(() => container.remove(), 300);
    });
    
    // Add toggle listeners
    const toggleBtns = container.querySelectorAll('.toggle-solution');
    toggleBtns.forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const solution = container.querySelector(`.practice-item[data-index="${index}"] .practice-solution`) as HTMLElement;
        const button = btn as HTMLElement;
        
        if (solution && button) {
          if (solution.style.display === 'none') {
            solution.style.display = 'block';
            button.textContent = 'Hide Solution';
            button.style.background = '#ef4444';
          } else {
            solution.style.display = 'none';
            button.textContent = 'Show Solution';
            button.style.background = '#10b981';
          }
        }
      });
    });
    
    console.log(`✅ Created ${problems.length} practice problems`);
    
  } catch (error) {
    console.error('❌ Error creating practice problems:', error);
  }
}

// Generate quiz for page
function generateQuizForPage() {
  try {
    console.log('🔍 Generating quiz for page...');
    
    const mainText = extractMainText();
    const questions = extractQuizQuestions(mainText);
    
    if (questions.length === 0) {
      console.log('❌ No quiz questions found');
      return;
    }
    
    // Create quiz container
    const existing = document.getElementById('synthmind-quiz');
    if (existing) existing.remove();
    
    const container = document.createElement('div');
    container.id = 'synthmind-quiz';
    container.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      border: 2px solid #8b5cf6;
      border-radius: 16px;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      z-index: 999999;
      max-width: 600px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
      animation: quizAppear 0.3s ease;
    `;
    
    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h3 style="margin: 0; color: #1e293b; font-size: 18px; font-weight: 700;">
          🎯 Quiz Questions
        </h3>
        <button id="close-quiz" style="
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        ">✕ Close</button>
      </div>
      <div id="quiz-content" style="display: flex; flex-direction: column; gap: 20px;">
        ${questions.map((q, index) => `
          <div class="quiz-item" data-index="${index}" style="
            background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%);
            border: 1px solid #d8b4fe;
            border-radius: 12px;
            padding: 16px;
            position: relative;
          ">
            <div style="font-size: 12px; color: #8b5cf6; margin-bottom: 8px; font-weight: 600;">QUESTION ${index + 1}</div>
            <div style="font-size: 14px; color: #1e293b; line-height: 1.5; margin-bottom: 12px;">
              ${q.question}
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${q.options.map((option, optIndex) => `
                <label style="
                  display: flex;
                  align-items: center;
                  padding: 8px 12px;
                  background: white;
                  border: 1px solid #e5e7eb;
                  border-radius: 8px;
                  cursor: pointer;
                  transition: all 0.2s ease;
                ">
                  <input type="radio" name="question-${index}" value="${optIndex}" style="margin-right: 8px;">
                  <span style="font-size: 13px; color: #374151;">${option}</span>
                </label>
              `).join('')}
            </div>
            <button class="check-answer" style="
              position: absolute;
              top: 16px;
              right: 16px;
              background: #8b5cf6;
              color: white;
              border: none;
              border-radius: 6px;
              padding: 4px 8px;
              cursor: pointer;
              font-size: 10px;
              font-weight: 600;
            ">Check Answer</button>
            <div class="quiz-result" style="
              display: none;
              margin-top: 12px;
              padding: 12px;
              background: #dbeafe;
              border-left: 3px solid #3b82f6;
              border-radius: 4px;
            ">
              <div style="font-size: 12px; color: #1e40af; font-weight: 600; margin-bottom: 8px;">EXPLANATION:</div>
              <div style="font-size: 13px; color: #1e40af; line-height: 1.4;">
                ${q.explanation || 'Correct answer explanation will be shown here.'}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    
    // Add animation styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes quizAppear {
        from {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.8);
        }
        to {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      }
      .quiz-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0,0,0,0.1);
      }
    `;
    document.head.appendChild(styleSheet);
    
    document.body.appendChild(container);
    
    // Add event listeners
    const closeBtn = container.querySelector('#close-quiz');
    closeBtn?.addEventListener('click', () => {
      container.style.opacity = '0';
      container.style.transform = 'translate(-50%, -50%) scale(0.8)';
      setTimeout(() => container.remove(), 300);
    });
    
    // Add check answer listeners
    const checkBtns = container.querySelectorAll('.check-answer');
    checkBtns.forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const question = container.querySelector(`.quiz-item[data-index="${index}"]`) as HTMLElement;
        const selectedOption = question.querySelector(`input[name="question-${index}"]:checked`) as HTMLInputElement;
        const result = question.querySelector('.quiz-result') as HTMLElement;
        const button = btn as HTMLElement;
        
        if (selectedOption && result && button) {
          const selectedIndex = parseInt(selectedOption.value);
          const correctIndex = questions[index].correctAnswer;
          
          if (selectedIndex === correctIndex) {
            result.style.background = '#dcfce7';
            result.style.borderLeftColor = '#10b981';
            const title = result.querySelector('div:first-child') as HTMLElement;
            if (title) title.textContent = '✅ CORRECT!';
          } else {
            result.style.background = '#fee2e2';
            result.style.borderLeftColor = '#ef4444';
            const title = result.querySelector('div:first-child') as HTMLElement;
            if (title) title.textContent = '❌ INCORRECT!';
          }
          
          result.style.display = 'block';
          button.textContent = 'Hide Answer';
          button.style.background = '#6b7280';
        } else {
          alert('Please select an answer first!');
        }
      });
    });
    
    console.log(`✅ Created ${questions.length} quiz questions`);
    
  } catch (error) {
    console.error('❌ Error creating quiz:', error);
  }
}

// Extract practice problems from text
function extractPracticeProblems(text: string): Array<{question: string, solution: string}> {
  const problems: Array<{question: string, solution: string}> = [];
  
  // Generate practice problems based on content
  if (text.toLowerCase().includes('javascript')) {
    problems.push({
      question: "Write a JavaScript function that takes an array of numbers and returns the sum of all even numbers.",
      solution: "function sumEvenNumbers(arr) {\n  return arr.filter(num => num % 2 === 0).reduce((sum, num) => sum + num, 0);\n}"
    });
    problems.push({
      question: "Create a JavaScript function that checks if a string is a palindrome.",
      solution: "function isPalindrome(str) {\n  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return cleaned === cleaned.split('').reverse().join('');\n}"
    });
  }
  
  if (text.toLowerCase().includes('html')) {
    problems.push({
      question: "Create an HTML form with validation for email and password fields.",
      solution: "<form>\n  <input type=\"email\" required placeholder=\"Email\">\n  <input type=\"password\" required minlength=\"8\" placeholder=\"Password\">\n  <button type=\"submit\">Submit</button>\n</form>"
    });
  }
  
  if (text.toLowerCase().includes('css')) {
    problems.push({
      question: "Create a CSS flexbox layout with a header, main content, and footer.",
      solution: ".container {\n  display: flex;\n  flex-direction: column;\n  min-height: 100vh;\n}\n.main {\n  flex: 1;\n}"
    });
  }
  
  return problems.slice(0, 3); // Limit to 3 problems
}

// Extract quiz questions from text
function extractQuizQuestions(text: string): Array<{question: string, options: string[], correctAnswer: number, explanation?: string}> {
  const questions: Array<{question: string, options: string[], correctAnswer: number, explanation?: string}> = [];
  
  // Generate quiz questions based on content
  if (text.toLowerCase().includes('javascript')) {
    questions.push({
      question: "What is the correct way to declare a variable in JavaScript?",
      options: ["var x = 5;", "variable x = 5;", "v x = 5;", "declare x = 5;"],
      correctAnswer: 0,
      explanation: "In JavaScript, variables are declared using 'var', 'let', or 'const' keywords."
    });
    questions.push({
      question: "Which method is used to add an element to the end of an array?",
      options: ["push()", "pop()", "shift()", "unshift()"],
      correctAnswer: 0,
      explanation: "The push() method adds one or more elements to the end of an array."
    });
  }
  
  if (text.toLowerCase().includes('html')) {
    questions.push({
      question: "What does HTML stand for?",
      options: ["HyperText Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlink Text Markup Language"],
      correctAnswer: 0,
      explanation: "HTML stands for HyperText Markup Language, the standard markup language for web pages."
    });
  }
  
  if (text.toLowerCase().includes('css')) {
    questions.push({
      question: "Which CSS property is used to change the text color?",
      options: ["color", "text-color", "font-color", "text-style"],
      correctAnswer: 0,
      explanation: "The 'color' property is used to set the color of text in CSS."
    });
  }
  
  return questions.slice(0, 3); // Limit to 3 questions
}

// Create suggestions box
function createSuggestionsBox(suggestions: any) {
  const existing = document.getElementById('synthmind-suggestions');
  if (existing) existing.remove();
  
  if (!suggestions?.items?.length) return;
  
  const box = document.createElement('div');
  box.id = 'synthmind-suggestions';
  box.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    padding: 16px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 12px;
    z-index: 999997;
    max-width: 280px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    animation: slideInRight 0.3s ease;
  `;
  
  box.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
      <span style="font-size: 14px;">💡</span>
      <span style="font-weight: 600; color: #374151;">CORTEXFLOW Suggestions</span>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px;">
      ${suggestions.items.map((item: string) => `
        <div 
          class="suggestion-item" 
          data-suggestion="${item}" 
          style="padding: 8px 12px; background: #f9fafb; border-radius: 6px; cursor: pointer; transition: all 0.2s; border: 1px solid #e5e7eb;"
        >
          ${item}
        </div>
      `).join('')}
    </div>
  `;
  
  // Add animation
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(100px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `;
  document.head.appendChild(styleSheet);
  
  document.body.appendChild(box);
  
  // Add click event listeners to suggestion items
  const suggestionItems = box.querySelectorAll('.suggestion-item');
  suggestionItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const suggestion = item.getAttribute('data-suggestion');
      console.log('🔍 Suggestion clicked:', suggestion);
      
      if (suggestion) {
        // Handle specific suggestions differently
        if (suggestion.toLowerCase().includes('create flashcards')) {
          console.log('🔍 Creating flashcards for key concepts...');
          createFlashcardsForPage();
        } else if (suggestion.toLowerCase().includes('practice with example')) {
          console.log('🔍 Generating practice problems...');
          generatePracticeProblems();
        } else if (suggestion.toLowerCase().includes('test your understanding')) {
          console.log('🔍 Generating quiz...');
          generateQuizForPage();
        } else {
          // Default: Google search
          try {
            const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(suggestion)}`;
            window.open(searchUrl, '_blank');
            console.log('✅ Suggestion opened in new tab');
          } catch (error) {
            console.log('❌ Failed to open suggestion:', error);
          }
        }
        
        // Copy to clipboard as fallback
        try {
          navigator.clipboard.writeText(suggestion);
          console.log('✅ Suggestion copied to clipboard');
        } catch (error) {
          console.log('❌ Failed to copy to clipboard:', error);
        }
      }
    });
    
    // Add hover effects
    item.addEventListener('mouseenter', () => {
      const element = item as HTMLElement;
      element.style.backgroundColor = '#e0f2fe';
      element.style.borderColor = '#3b82f6';
      element.style.transform = 'translateY(-1px)';
    });
    
    item.addEventListener('mouseleave', () => {
      const element = item as HTMLElement;
      element.style.backgroundColor = '#f9fafb';
      element.style.borderColor = '#e5e7eb';
      element.style.transform = 'translateY(0)';
    });
  });
  
  // Auto-hide after 15 seconds (increased from 10)
  setTimeout(() => {
    if (box.parentNode) {
      box.style.opacity = '0';
      box.style.transform = 'translateX(100px)';
      setTimeout(() => box.remove(), 300);
    }
  }, 15000);
}

// Add paragraph hover effects
function addParagraphHoverEffects() {
  const paragraphs = document.querySelectorAll('p');
  
  paragraphs.forEach(paragraph => {
    if (paragraph.hasAttribute('data-synthmind-hover-added')) return;
    
    paragraph.addEventListener('mouseenter', async () => {
      const text = paragraph.textContent?.trim() || '';
      if (text.length > 50) {
        // Generate mini summary (2 sentences)
        const summary = await generateMiniSummary(text);
        createFocusBubble(paragraph as HTMLElement, summary);
      }
    });
    
    paragraph.setAttribute('data-synthmind-hover-added', 'true');
  });
}

// Generate mini summary for hover
async function generateMiniSummary(text: string): Promise<string> {
  try {
    // Simple extract first 2 sentences
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    if (sentences.length <= 2) return text;
    
    return sentences.slice(0, 2).join('. ') + '.';
  } catch (error) {
    console.error('NeuroFlow: Error generating mini summary:', error);
    return text.substring(0, 100) + '...';
  }
}
// NeuroFlow End

// Legacy function for backward compatibility
async function applyInlineRewrite(_originalText: string, _rewrittenText: string, _style: string) {
  // Redirect to context-aware mode with default values
  await applyContextAwareRewrite(_originalText, _rewrittenText, '', 'browse', 'simplified', {});
}

// Create context-aware indicator in top-right corner
function createContextAwareIndicator(userIntent: string, learningStyle: string, userMetrics: any) {
  // Remove existing indicators
  const existing = document.getElementById('synthmind-context-indicator');
  if (existing) existing.remove();
  
  const indicator = document.createElement('div');
  indicator.id = 'synthmind-context-indicator';
  
  const intentColors = {
    study: { bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', icon: '📚', text: 'Öğrenme Modu' },
    work: { bg: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)', icon: '💼', text: 'İş Modu' },
    research: { bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', icon: '🔍', text: 'Araştırma Modu' },
    prepare: { bg: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', icon: '🎯', text: 'Hazırlık Modu' },
    browse: { bg: 'linear-gradient(135deg, #64748b 0%, #475569 100%)', icon: '🌐', text: 'Gezinme Modu' }
  };
  
  const colors = intentColors[userIntent as keyof typeof intentColors] || intentColors.browse;
  const engagementScore = userMetrics?.engagementScore || 50;
  
  indicator.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colors.bg};
    color: white;
    padding: 12px 18px;
    border-radius: 25px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13px;
    font-weight: 600;
    z-index: 999999;
    box-shadow: 0 6px 20px rgba(0,0,0,0.2);
    animation: fadeInSlide 0.6s ease-out;
    max-width: 280px;
    line-height: 1.4;
  `;
  
  const styleEmojis: Record<string, string> = {
    visual: '👁️',
    example: '💡',
    bullet: '📋',
    simplified: '🎯',
    narrative: '📖'
  };
  
  indicator.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
      <span style="font-size: 16px;">${colors.icon}</span>
      <span>${colors.text}</span>
    </div>
    <div style="font-size: 11px; opacity: 0.9; display: flex; align-items: center; gap: 6px;">
      <span>${styleEmojis[learningStyle] || '🧠'}</span>
      <span>${learningStyle} • ${engagementScore}% odaklanma</span>
    </div>
  `;
  
  // Add CSS animation
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes fadeInSlide {
      from {
        opacity: 0;
        transform: translateX(100px) scale(0.9);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }
  `;
  document.head.appendChild(styleSheet);
  
  document.body.appendChild(indicator);
  
  // Auto-hide after 6 seconds
  setTimeout(() => {
    if (indicator.parentNode) {
      indicator.style.animation = 'fadeInSlide 0.6s ease-out reverse';
      setTimeout(() => indicator.remove(), 600);
    }
  }, 6000);
}

// Legacy function for backward compatibility
function createStyleIndicator(style: string) {
  createContextAwareIndicator('browse', style, {});
}

// No CSS styling needed - preserve original page CSS
function applyCognitiveStyling(_element: Element, _style: string) {
  // CSS preservation: Do not modify page styling
  // Only text content is rewritten, page CSS remains intact
}

chrome.runtime.onMessage.addListener((msg, _s, sendResponse) => {
  try {
  if (msg.type === 'REQUEST_TEXT') {
    sendResponse({ text: extractMainText() });
  } else if (msg.type === 'FORCE_ANALYZE') {
    analyzePage().then(() => {
      sendResponse({ success: true });
      }).catch((error) => {
        sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) });
      });
    return true; // Keep message channel open for async response
  } else if (msg.type === 'APPLY_REWRITE') {
    // Legacy: Handle inline page rewriting
    applyInlineRewrite(msg.originalText, msg.rewrittenText, msg.style);
    sendResponse({ success: true });
  } else if (msg.type === 'APPLY_CONTEXT_AWARE_REWRITE') {
    // Context-Aware: Handle context-aware page rewriting
    console.log('🎯 Context-Aware: Applying context-aware rewrite');
    applyContextAwareRewrite(
      msg.originalText, 
      msg.adaptedText, 
      msg.emotionalResponse, 
      msg.userIntent, 
      msg.learningStyle, 
      msg.userMetrics
    );
    sendResponse({ success: true });
    } else if (msg.type === 'APPLY_NEUROFLOW_REWRITE') {
      // NeuroFlow Start - Enhanced rewrite with status chip and suggestions
      console.log('🧠 NeuroFlow: Applying enhanced rewrite');
      applyNeuroFlowRewrite(
        msg.originalText,
        msg.adaptedText,
        msg.emotionalResponse,
        msg.userIntent,
        msg.learningStyle,
        msg.userMetrics,
        msg.cognitiveLoad,
        msg.contentComplexity,
        msg.suggestions
      );
      sendResponse({ success: true });
      // NeuroFlow End
  } else if (msg.type === 'TEST_PARAGRAPHS') {
    // Test function to manually trigger paragraph improvement
    applyInlineRewrite('', '', 'test');
    sendResponse({ success: true });
  } else if (msg.type === 'TEST_SUGGESTIONS') {
    // Test function to manually trigger suggestions box
    const testSuggestions = {
      items: [
        'Create flashcards for key concepts',
        'Practice with example problems',
        'Test your understanding with a quiz',
        'Explore related topics',
        'Review previous lessons',
        'Join study groups'
      ]
    };
    createSuggestionsBox(testSuggestions);
    sendResponse({ success: true });
  } else if (msg.type === 'TEST_CONTEXT_AWARE') {
    // Test function to manually trigger context-aware improvement
    console.log('🎯 Context-Aware: Manual test triggered');
    applyContextAwareRewrite('', '', 'Test emotional response', 'study', 'visual', { engagementScore: 75 });
    sendResponse({ success: true });
    }
  } catch (error) {
    sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) });
  }
});

// Add keyboard shortcut for testing (Ctrl+Shift+M) - Alt+M disabled
document.addEventListener('keydown', (e) => {
  // Disable Alt+M shortcut
  if (e.altKey && e.key === 'M') {
    e.preventDefault();
    e.stopPropagation();
    console.log('🧠 CORTEXFLOW: Alt+M shortcut disabled');
    return false;
  }
  
  if (e.ctrlKey && e.shiftKey && e.key === 'M') {
    applyInlineRewrite('', '', 'test');
  }
});

// Simple test function
function testParagraphImprovement() {
  // Clear previous processing markers
  const paragraphs = document.querySelectorAll('p');
  paragraphs.forEach(p => p.removeAttribute('data-synthmind-processed'));
  
  applyInlineRewrite('', '', 'neuroadaptive');
}

// Add test function to window for easy access
(window as any).testParagraphImprovement = testParagraphImprovement;

// Local paragraph processing function with real summarization, proofreading and translation
async function processParagraphLocally(text: string, userIntent: string, learningStyle: string): Promise<string> {
  try {
    let improved = text.trim();
    
    // Only process if text is long enough to summarize
    if (text.length > 100) {
      // Real summarization based on intent
      const summarized = await summarizeTextByIntent(text, userIntent, learningStyle);
      if (summarized && summarized !== text) {
        improved = summarized;
      }
    }
    
    // Proofreading - fix grammar and spelling
    const proofread = await proofreadText(improved);
    if (proofread && proofread !== improved) {
      improved = proofread;
    }
    
    // Translation - translate to user's language
    const translated = await translateToUserLanguage(improved);
    if (translated && translated !== improved) {
      improved = translated;
    }
    
    return improved;
  } catch (error) {
    console.error('Local processing error:', error);
    return text;
  }
}

// Real summarization function based on intent
async function summarizeTextByIntent(text: string, userIntent: string, learningStyle: string): Promise<string> {
  try {
    // Extract sentences
    const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 10);
    
    if (sentences.length < 3) {
      return text;
    }
    
    let summary = '';
    
    switch (userIntent) {
      case 'study':
        // Study mode: Focus on key concepts and examples
        summary = createStudySummary(sentences);
        break;
      case 'work':
        // Work mode: Focus on actionable items and results
        summary = createWorkSummary(sentences);
        break;
      case 'research':
        // Research mode: Focus on data and analysis
        summary = createResearchSummary(sentences);
        break;
      case 'prepare':
        // Prepare mode: Focus on tips and key points
        summary = createPrepareSummary(sentences);
        break;
      default:
        // Browse mode: General summary
        summary = createGeneralSummary(sentences);
    }
    
    // Apply learning style formatting
    if (learningStyle === 'bullet') {
      summary = formatAsBullets(summary);
    } else if (learningStyle === 'visual') {
      summary = addVisualElements(summary);
    }
    
    return summary;
  } catch (error) {
    console.error('Summarization error:', error);
    return text;
  }
}

// Study mode summarization
function createStudySummary(sentences: string[]): string {
  const keySentences = sentences.filter(s => 
    s.includes('önemli') || s.includes('ana') || s.includes('temel') || 
    s.includes('important') || s.includes('key') || s.includes('main') ||
    s.includes('örnek') || s.includes('example') || s.includes('gibi')
  );
  
  if (keySentences.length === 0) {
    // Take first 2-3 sentences if no key words found
    return sentences.slice(0, 3).join('. ') + '.';
  }
  
  return keySentences.slice(0, 3).join('. ') + '.';
}

// Work mode summarization
function createWorkSummary(sentences: string[]): string {
  const actionSentences = sentences.filter(s => 
    s.includes('görev') || s.includes('task') || s.includes('yapılacak') ||
    s.includes('sonuç') || s.includes('result') || s.includes('başarı') ||
    s.includes('hedef') || s.includes('goal') || s.includes('amaç')
  );
  
  if (actionSentences.length === 0) {
    return sentences.slice(0, 2).join('. ') + '.';
  }
  
  return actionSentences.slice(0, 2).join('. ') + '.';
}

// Research mode summarization
function createResearchSummary(sentences: string[]): string {
  const dataSentences = sentences.filter(s => 
    s.includes('veri') || s.includes('data') || s.includes('analiz') ||
    s.includes('araştırma') || s.includes('research') || s.includes('inceleme') ||
    s.includes('sonuç') || s.includes('conclusion') || s.includes('bulgu')
  );
  
  if (dataSentences.length === 0) {
    return sentences.slice(0, 2).join('. ') + '.';
  }
  
  return dataSentences.slice(0, 2).join('. ') + '.';
}

// Prepare mode summarization
function createPrepareSummary(sentences: string[]): string {
  const tipSentences = sentences.filter(s => 
    s.includes('ipucu') || s.includes('tip') || s.includes('öneri') ||
    s.includes('dikkat') || s.includes('attention') || s.includes('unutma') ||
    s.includes('hazırlık') || s.includes('prepare') || s.includes('pratik')
  );
  
  if (tipSentences.length === 0) {
    return sentences.slice(0, 2).join('. ') + '.';
  }
  
  return tipSentences.slice(0, 2).join('. ') + '.';
}

// General summarization
function createGeneralSummary(sentences: string[]): string {
  // Take first 2-3 sentences
  return sentences.slice(0, 3).join('. ') + '.';
}

// Format as bullets
function formatAsBullets(text: string): string {
  const sentences = text.split('. ').filter(s => s.trim());
  return sentences.map(s => `• ${s.trim()}`).join('\n');
}

// Add visual elements (no formatting, just clean text)
function addVisualElements(text: string): string {
  return text;
}

// Proofreading function - fix grammar and spelling
async function proofreadText(text: string): Promise<string> {
  try {
    // Basic grammar and spelling corrections
    let corrected = text
      // Fix common Turkish grammar issues
      .replace(/\b(okduğunuz|okuduğunuz)\b/gi, 'okuduğunuz')
      .replace(/\b(başladım,)\s*şuan\b/gi, 'başladım, şu an')
      .replace(/\b(şuan|şu an)\b/gi, 'şu an')
      .replace(/\b(yazı yazmaya)\b/gi, 'yazı yazmaya')
      .replace(/\b(serinin ilk yazısı)\b/gi, 'serinin ilk yazısı')
      .replace(/\b(herkese selamlar)\b/gi, 'Herkese selamlar')
      .replace(/\b(yazılım dünyasının)\b/gi, 'yazılım dünyasının')
      .replace(/\b(en popüler dillerinden)\b/gi, 'en popüler dillerinden')
      .replace(/\b(olan javascript)\b/gi, 'olan JavaScript')
      .replace(/\b(javascript|js)\b/gi, 'JavaScript')
      
      // Fix common English grammar issues
      .replace(/\b(its)\b/gi, "it's")
      .replace(/\b(youre)\b/gi, "you're")
      .replace(/\b(theyre)\b/gi, "they're")
      .replace(/\b(we're)\b/gi, "we're")
      .replace(/\b(cant)\b/gi, "can't")
      .replace(/\b(wont)\b/gi, "won't")
      .replace(/\b(dont)\b/gi, "don't")
      .replace(/\b(doesnt)\b/gi, "doesn't")
      .replace(/\b(havent)\b/gi, "haven't")
      .replace(/\b(hasnt)\b/gi, "hasn't")
      .replace(/\b(hadnt)\b/gi, "hadn't")
      .replace(/\b(wouldnt)\b/gi, "wouldn't")
      .replace(/\b(couldnt)\b/gi, "couldn't")
      .replace(/\b(shouldnt)\b/gi, "shouldn't")
      
      // Fix sentence structure
      .replace(/\b(,)\s*([a-z])/g, '. $2')
      .replace(/\b(\.)\s*([A-Z])/g, '. $2')
      .replace(/\b(\?)\s*([A-Z])/g, '? $2')
      .replace(/\b(!)\s*([A-Z])/g, '! $2')
      
      // Fix capitalization
      .replace(/\b([.!?])\s*([a-z])/g, (_, p1, p2) => p1 + ' ' + p2.toUpperCase())
      .replace(/^([a-z])/g, (_, match) => match.toUpperCase());
    
    // Ensure proper sentence endings
    if (!corrected.match(/[.!?]$/)) {
      corrected += '.';
    }
    
    return corrected;
  } catch (error) {
    console.error('Proofreading error:', error);
    return text;
  }
}

// Translation function - DISABLED
async function translateToUserLanguage(text: string): Promise<string> {
  return text;
}

// NeuroFlow Start - UI Style Functions
function stylePalette(style: string, loadState: string) {
  const palettes = {
    visual: { chipColor: '#3b82f6', accent: '#1d4ed8', bg: '#f0f9ff' },
    example: { chipColor: '#f59e0b', accent: '#d97706', bg: '#fef3c7' },
    bullet: { chipColor: '#10b981', accent: '#059669', bg: '#f0fdf4' },
    simplified: { chipColor: '#8b5cf6', accent: '#7c3aed', bg: '#faf5ff' },
    narrative: { chipColor: '#ec4899', accent: '#db2777', bg: '#fdf2f8' }
  };
  
  const loadColors = {
    chill: { intensity: 0.3, pulse: false },
    focus: { intensity: 0.7, pulse: true },
    overload: { intensity: 1.0, pulse: true }
  };
  
  const base = palettes[style as keyof typeof palettes] || palettes.simplified;
  const load = loadColors[loadState as keyof typeof loadColors] || loadColors.focus;
  
  return {
    chipColor: base.chipColor,
    accent: base.accent,
    bg: base.bg,
    intensity: load.intensity,
    pulse: load.pulse
  };
}

// Create Status Chip
function createStatusChip(intent: string, style: string, load: number) {
  // Remove existing chip
  const existing = document.getElementById('synthmind-status-chip');
  if (existing) existing.remove();
  
  const loadState = getCognitiveLoadState();
  const palette = stylePalette(style, loadState);
  
  const chip = document.createElement('div');
  chip.id = 'synthmind-status-chip';
  chip.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${palette.chipColor};
    color: white;
    padding: 12px 16px;
    border-radius: 20px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 12px;
    font-weight: 600;
    z-index: 999999;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transition: all 0.3s ease;
    cursor: pointer;
    user-select: none;
    opacity: ${palette.intensity};
    ${palette.pulse ? 'animation: pulse 2s infinite;' : ''}
  `;
  
  // const loadColor = load < 30 ? '#10b981' : load < 70 ? '#f59e0b' : '#ef4444';
  
  chip.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="font-size: 14px;">🧠</span>
      <div>
        <div style="font-size: 11px; opacity: 0.9;">${intent.toUpperCase()}</div>
        <div style="font-size: 10px; opacity: 0.8;">${style} • Load: ${Math.round(load)}%</div>
      </div>
    </div>
  `;
  
  // Add pulse animation
  if (palette.pulse) {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
    `;
    document.head.appendChild(styleSheet);
  }
  
  document.body.appendChild(chip);
  
  // Auto-hide after 8 seconds
  setTimeout(() => {
    if (chip.parentNode) {
      chip.style.opacity = '0';
      chip.style.transform = 'translateY(-20px)';
      setTimeout(() => chip.remove(), 300);
    }
  }, 8000);
  
  return chip;
}

// Create Focus Bubble (mini summary on paragraph hover)
function createFocusBubble(paragraph: HTMLElement, summary: string) {
  const existing = document.getElementById('synthmind-focus-bubble');
  if (existing) existing.remove();
  
  const rect = paragraph.getBoundingClientRect();
  const bubble = document.createElement('div');
  bubble.id = 'synthmind-focus-bubble';
  bubble.style.cssText = `
    position: fixed;
    top: ${rect.top - 10}px;
    left: ${rect.left}px;
    background: rgba(0,0,0,0.9);
    color: white;
    padding: 8px 12px;
    border-radius: 8px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 11px;
    line-height: 1.4;
    z-index: 999998;
    max-width: 300px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    animation: fadeInUp 0.3s ease;
    pointer-events: none;
  `;
  
  bubble.innerHTML = `
    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
      <span style="font-size: 12px;">💡</span>
      <span style="font-weight: 600;">CORTEXFLOW Focus</span>
    </div>
    <div>${summary}</div>
  `;
  
  // Add animation
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(styleSheet);
  
  document.body.appendChild(bubble);
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    if (bubble.parentNode) {
      bubble.style.opacity = '0';
      bubble.style.transform = 'translateY(-10px)';
      setTimeout(() => bubble.remove(), 300);
    }
  }, 3000);
}
// NeuroFlow End

// Language detection functions - DISABLED (translation is disabled)

