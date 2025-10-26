import { saveTab, saveContextConnection, saveLearningProfile, getLearningProfile, cleanupOldData } from './lib/idb';
import { ChromeAIAdapter, LocalStubAI } from './lib/aiAdapter';

// AI Logic Start - Initialize AI Adapter
const ai = 'ai' in chrome ? new ChromeAIAdapter() : new LocalStubAI();
console.log('CORTEXFLOW AI initialized:', 'ai' in chrome ? 'Chrome AI' : 'Local Stub');

// Throttle AI calls to prevent excessive API usage
const aiCallThrottle = new Map<string, number>();
const THROTTLE_DELAY = 5000; // 5 seconds

function isThrottled(url: string): boolean {
  const lastCall = aiCallThrottle.get(url) || 0;
  return Date.now() - lastCall < THROTTLE_DELAY;
}

function setThrottle(url: string): void {
  aiCallThrottle.set(url, Date.now());
}
// AI Logic End


chrome.runtime.onMessage.addListener(async (msg, _sender, sendResponse) => {
  console.log('🔍 Background received message:', msg);
  
  if (msg?.type === 'PING') {
    console.log('🏓 Background: Pong!');
    sendResponse({ status: 'ready' });
    return true;
  }
  
  if (msg?.type === 'TRANSLATE_TEXT') {
    sendResponse({ translatedText: msg.text });
    return true; // Keep message channel open for async response
  }
  
  if (msg?.type === 'IMPROVE_PARAGRAPH') {
    const { text } = msg;
    
    // Simple improvement
    let improvedText = text.trim();
    
    if (improvedText.length > 100) {
      // Simple summarization
      const sentences = improvedText.split(/[.!?]+/).filter((s: string) => s.trim().length > 10);
      
      if (sentences.length > 2) {
        // Take first 2 sentences
        improvedText = sentences.slice(0, 2).join('. ').trim() + '.';
      }
      
      // Add some improvements
      improvedText = improvedText
        .replace(/\b(önemli|important)\b/gi, '**$1**')
        .replace(/\b(örnek|example)\b/gi, '💡 $1')
        .replace(/\b(dikkat|attention)\b/gi, '⚠️ $1');
    }
    
    // Always add improvement indicator
    if (improvedText !== text) {
      improvedText += ' ✨';
    }
    
    // Send response immediately
    const response = { improvedText };
    sendResponse(response);
    
    return true; // Keep message channel open for async response
  } else if (msg?.type === 'IMPROVE_PARAGRAPH_CONTEXT_AWARE') {
    const { text, userIntent, learningStyle } = msg;
    
    try {
      // Use AI to improve paragraph with context awareness
      const improvedText = await ai.adaptContentForIntent(text, userIntent, learningStyle);
      
      // Send response immediately
      const response = { improvedText };
      sendResponse(response);
      
      return true; // Keep message channel open for async response
    } catch (error) {
      console.error('Context-aware paragraph improvement error:', error);
      // Fallback to simple improvement
      const response = { improvedText: text + ' ✨' };
      sendResponse(response);
      return true; // Keep message channel open for async response
    }
  } else if (msg?.type === 'GENERATE_QUIZ') {
    console.log('🎯 Quiz: Generating quiz questions');
    console.log('🎯 Quiz: Content length:', msg.content?.length || 0);
    console.log('🎯 Quiz: Topic:', msg.topic);
    console.log('🎯 Quiz: Difficulty:', msg.difficulty);
    
    const { content, topic, difficulty } = msg;
    
    try {
      // Generate quiz questions using AI
      const questions = await ai.generateQuizQuestions(content, topic, difficulty || 'medium');
      
      console.log('🎯 Quiz: Generated', questions.length, 'questions');
      console.log('🎯 Quiz: Questions:', questions);
      
      // Send response immediately
      const response = { questions };
      sendResponse(response);
      
      return true; // Keep message channel open for async response
    } catch (error) {
      console.error('Quiz generation error:', error);
      const response = { questions: [] };
      sendResponse(response);
      return true; // Keep message channel open for async response
    }
  } else if (msg?.type === 'OPEN_SUGGESTION') {
    console.log('🔍 Opening suggestion:', msg.suggestion);
    
    try {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(msg.suggestion)}`;
      await chrome.tabs.create({ url: searchUrl });
      console.log('✅ Suggestion opened successfully');
      sendResponse({ success: true });
    } catch (error) {
      console.error('Error opening suggestion:', error);
      sendResponse({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
    
    return true; // Keep message channel open for async response
  } else if (msg?.type === 'PAGE_ANALYZED') {
    // NeuroFlow Start - Enhanced Analysis with Cognitive Load
    const { url, title, topics, sample, text, userMetrics, cognitiveData, cognitiveLoad, contentComplexity } = msg.payload;
    
    // Throttle AI calls per URL
    if (isThrottled(url)) {
      console.log('AI call throttled for:', url);
      await saveTab(msg.payload);
      return;
    }
    
    try {
      setThrottle(url);
      
      // NeuroFlow Start - Enhanced Intent Detection with Cognitive Load
      const userIntent = await ai.detectUserIntent(text || sample);
      
      // Detect learning style with cognitive load adaptation
      const userId = 'default_user'; // In real app, get from auth
      let learningStyle = await ai.detectLearningStyle(text || sample, userId);
      
      // NeuroFlow: Adapt learning style based on cognitive load
      if (cognitiveLoad?.state === 'overload') {
        // Overload: prefer simplified styles
        if (learningStyle === 'narrative') learningStyle = 'simplified';
        if (learningStyle === 'visual') learningStyle = 'bullet';
        console.log('🧠 NeuroFlow: Adapted style for overload:', learningStyle);
      } else if (cognitiveLoad?.state === 'chill') {
        // Chill: can handle more complex styles
        if (learningStyle === 'simplified') learningStyle = 'narrative';
        console.log('🧠 NeuroFlow: Enhanced style for chill state:', learningStyle);
      }
      
      const currentProfile = await getLearningProfile(userId) || { userId, styles: {} };
      // NeuroFlow End
      
      // Update learning style frequency
      currentProfile.styles[learningStyle] = (currentProfile.styles[learningStyle] || 0) + 1;
      currentProfile.cognitiveStyle = learningStyle;
      currentProfile.userIntent = userIntent;
      currentProfile.lastUpdate = Date.now();
      await saveLearningProfile(userId, currentProfile);
      
      // Save intent and cognitive style to preferences
      await chrome.storage.local.set({ 
        cognitive_style: learningStyle,
        user_intent: userIntent,
        last_cognitive_update: Date.now()
      });
      
      // Context-Aware: Generate emotional response
      console.log('💝 Emotional: Generating response for intent:', userIntent);
      const emotionalResponse = await ai.generateEmotionalResponse(userIntent, text || sample, userMetrics);
      
      // Context-Aware: Adapt content for intent and style
      console.log('🎨 Content: Adapting for intent and style');
      const adaptedContent = await ai.adaptContentForIntent(text || sample, userIntent, learningStyle);
      
      // NeuroFlow Start - Enhanced Rewrite with Status Chip and Suggestions
      if (text && text.length > 200) {
        console.log('🧠 NeuroFlow: Triggering enhanced paragraph improvement');
        
        // Generate suggestions based on intent
        const suggestions = await generateIntentSuggestions(userIntent, text, cognitiveLoad);
        
        // Send rewrite command to content script with NeuroFlow enhancements
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
          await chrome.tabs.sendMessage(tab.id, {
            type: 'APPLY_NEUROFLOW_REWRITE',
            originalText: text,
            adaptedText: adaptedContent,
            emotionalResponse: emotionalResponse,
            userIntent: userIntent,
            learningStyle: learningStyle,
            userMetrics: userMetrics,
            cognitiveLoad: cognitiveLoad,
            contentComplexity: contentComplexity,
            suggestions: suggestions,
            url: url
          }).catch(() => {
            console.log('Content script not ready for NeuroFlow improvement');
          });
        }
      }
      // NeuroFlow End
      
      // Quiz Generation Start - Auto-generate quiz for study intent
      if (userIntent === 'study' && text && text.length > 500) {
        try {
          // Generate quiz questions
          const quizResponse = await chrome.runtime.sendMessage({
            type: 'GENERATE_QUIZ',
            content: text,
            topic: topics[0] || 'Genel Konu',
            difficulty: cognitiveLoad?.state === 'overload' ? 'easy' : 
                       cognitiveLoad?.state === 'chill' ? 'hard' : 'medium'
          });
          
          if (quizResponse?.questions?.length > 0) {
            console.log('🎯 Quiz: Generated', quizResponse.questions.length, 'questions');
            
            // Send quiz to sidepanel
            await chrome.runtime.sendMessage({
              type: 'QUIZ_GENERATED',
              questions: quizResponse.questions,
              topic: topics[0] || 'Genel Konu',
              url: url,
              title: title
            });
          }
        } catch (error) {
          console.error('Quiz generation error:', error);
        }
      }
      // Quiz Generation End
      
      // Get recent tabs for context connections
      const recentTabs = await chrome.storage.local.get(['recentTabs']);
      const tabs = recentTabs.recentTabs || [];

      // Calculate context connections with previous tabs
      for (const prevTab of tabs.slice(-5)) { // Check last 5 tabs
        if (prevTab.url !== url && prevTab.topics) {
          const similarity = calculateTopicSimilarity(topics, prevTab.topics);
          if (similarity > 0.3) { // 30% similarity threshold
            await saveContextConnection(prevTab.url, url, similarity);
            console.log('Context connection saved:', { from: prevTab.title, to: title, similarity });
          }
        }
      }

      // Update recent tabs with context-aware data
      const updatedTabs = [...tabs.filter((t: any) => t.url !== url), {
        ...msg.payload,
        cognitiveStyle: learningStyle,
        userIntent: userIntent,
        emotionalResponse: emotionalResponse,
        adaptedContent: adaptedContent,
        userMetrics,
        cognitiveData
      }].slice(-10);
      await chrome.storage.local.set({ recentTabs: updatedTabs });
      
      // Cleanup old data periodically
      if (Math.random() < 0.1) { // 10% chance
        await cleanupOldData();
      }
      
    } catch (error) {
      console.error('Context-Aware processing error:', error);
    }
    
    await saveTab(msg.payload);
    // AI Logic End
  }
});

// NeuroFlow Start - Intent-based Suggestions Generator
async function generateIntentSuggestions(intent: string, _content: string, cognitiveLoad: any) {
  try {
    const suggestions = {
      type: intent,
      items: [] as string[],
      cognitiveLoad: cognitiveLoad?.state || 'focus'
    };
    
    switch (intent) {
      case 'study':
        suggestions.items = [
          '📚 Create flashcards for key concepts',
          '💡 Practice with example problems',
          '🎯 Test your understanding with a quiz'
        ];
        break;
      case 'work':
        suggestions.items = [
          '✅ Create action items from this content',
          '📊 Extract key metrics and data points',
          '🎯 Set follow-up tasks and deadlines'
        ];
        break;
      case 'research':
        suggestions.items = [
          '🔍 Find related research papers',
          '📝 Take detailed notes with citations',
          '📊 Create a research summary document'
        ];
        break;
      case 'prepare':
        suggestions.items = [
          '🎯 Practice interview questions on this topic',
          '📝 Create talking points and examples',
          '⏰ Set up practice sessions'
        ];
        break;
      default: // browse
        suggestions.items = [
          '⭐ Bookmark interesting sections',
          '📝 Take quick notes on key points',
          '🔗 Explore related topics'
        ];
    }
    
    // Adapt suggestions based on cognitive load
    if (cognitiveLoad?.state === 'overload') {
      suggestions.items = suggestions.items.slice(0, 1); // Only show 1 suggestion
    } else if (cognitiveLoad?.state === 'chill') {
      suggestions.items.push('🌟 Explore deeper into this topic');
    }
    
    return suggestions;
  } catch (error) {
    console.error('NeuroFlow: Error generating suggestions:', error);
    return { type: intent, items: ['💡 Take notes on key points'], cognitiveLoad: 'focus' };
  }
}
// NeuroFlow End

// AI Logic Start - Topic similarity calculation
function calculateTopicSimilarity(topics1: string[], topics2: string[]): number {
  if (!topics1?.length || !topics2?.length) return 0;
  
  const set1 = new Set(topics1.map(t => t.toLowerCase()));
  const set2 = new Set(topics2.map(t => t.toLowerCase()));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
}
// AI Logic End

// Handle action button click (extension icon click)
chrome.action.onClicked.addListener(async (tab) => {
  try {
    if (chrome.sidePanel) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      console.log('🧠 CORTEXFLOW: Side panel opened via action button');
    } else {
      // Fallback: open in new tab if sidePanel not available
      await chrome.tabs.create({ url: chrome.runtime.getURL('sidepanel/index.html') });
      console.log('🧠 CORTEXFLOW: Opened in new tab (sidePanel not available)');
    }
  } catch (error) {
    console.error('CORTEXFLOW: Error opening side panel:', error);
  }
});


// AI Logic Start - Initialize NeuroAdaptive system
chrome.runtime.onInstalled.addListener(async () => {
  console.log('🧠 CORTEXFLOW NeuroFlow Edition installed - Inline rewrite mode ready');
  
  // Set default preferences for inline mode
  await chrome.storage.local.set({
    autoSummarize: true,
    learningMode: 'adaptive',
    showSuggestions: true,
    neuro_adaptive_mode: true,
    inline_rewrite_mode: true
  });
});
// AI Logic End
