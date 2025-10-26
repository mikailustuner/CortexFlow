// NeuroFlow Start - Enhanced Summary Options
export interface SummaryOptions {
  maxLength?: number;
  preserveStructure?: boolean;
  includeKeyPoints?: boolean;
  language?: string;
  contextAware?: boolean;
  emotionalTone?: string;
  compression?: number; // 0-1, how much to compress
  preserveCode?: boolean; // Keep code blocks intact
  cognitiveLoad?: 'chill' | 'focus' | 'overload';
  learningStyle?: 'visual' | 'verbal' | 'example' | 'bullet' | 'simplified' | 'narrative';
}
// NeuroFlow End

// NeuroFlow Start - Enhanced toPlain with Cognitive Load Adaptation
export const toPlain = (t: string, options: SummaryOptions = {}) => {
  const { 
    maxLength = 800, 
    preserveStructure = true, 
    includeKeyPoints = true,
    compression = 0.4,
    cognitiveLoad = 'focus',
    learningStyle = 'simplified',
    preserveCode = true
  } = options;
  
  // NeuroFlow: Adjust compression based on cognitive load
  const adjustedCompression = cognitiveLoad === 'overload' ? Math.min(compression + 0.2, 0.8) :
                             cognitiveLoad === 'chill' ? Math.max(compression - 0.1, 0.2) :
                             compression;
  
  const adjustedMaxLength = Math.round(maxLength * (1 - adjustedCompression));
  
  // Preserve code blocks if requested
  let processedText = t;
  const codeBlocks: string[] = [];
  if (preserveCode) {
    processedText = processedText.replace(/```[\s\S]*?```/g, (match, index) => {
      codeBlocks.push(match);
      return `__CODE_BLOCK_${index}__`;
    });
  }
  
  // Always enhance text, even if it's short
  if (processedText.length <= adjustedMaxLength) {
    // Enhance short text with context-aware improvements
    let enhanced = processedText.trim();
    
    // Add context-aware enhancements based on learning style
    enhanced = applyStyleEnhancements(enhanced, learningStyle);
    
    // Restore code blocks
    if (preserveCode) {
      enhanced = enhanced.replace(/__CODE_BLOCK_(\d+)__/g, (match, index) => {
        return codeBlocks[parseInt(index)] || match;
      });
    }
    
    return enhanced + ' ✨';
  }
  
  // Extract key sentences using enhanced scoring
  const sentences = extractSentences(processedText);
  const scoredSentences = scoreSentences(sentences, learningStyle, cognitiveLoad);
  const keySentences = selectKeySentences(scoredSentences, adjustedMaxLength);
  
  if (preserveStructure && includeKeyPoints) {
    const summary = createStructuredSummary(keySentences, processedText, learningStyle);
    // Restore code blocks
    if (preserveCode) {
      return summary.replace(/__CODE_BLOCK_(\d+)__/g, (match, index) => {
        return codeBlocks[parseInt(index)] || match;
      });
    }
    return summary;
  }
  
  const result = keySentences.map(s => s.text).join(' ').slice(0, adjustedMaxLength);
  // Restore code blocks
  if (preserveCode) {
    return result.replace(/__CODE_BLOCK_(\d+)__/g, (match, index) => {
      return codeBlocks[parseInt(index)] || match;
    });
  }
  return result;
};
// NeuroFlow End

export const toBullets = (t: string, options: SummaryOptions = {}) => {
  const { maxLength = 1000 } = options;
  
  const sentences = extractSentences(t);
  const scoredSentences = scoreSentences(sentences);
  const keySentences = selectKeySentences(scoredSentences, maxLength);
  
  return keySentences.map(s => `• ${s.text}`).join('\n');
};

export const toExamples = (t: string, options: SummaryOptions = {}) => {
  const { maxLength = 1200 } = options;
  
  // Extract examples and key concepts
  const examples = extractExamples(t);
  const concepts = extractKeyConcepts(t);
  
  let result = 'Örnekler ve Anahtar Kavramlar:\n\n';
  
  if (concepts.length > 0) {
    result += '🔑 Anahtar Kavramlar:\n';
    concepts.slice(0, 3).forEach((concept, i) => {
      result += `${i + 1}) ${concept}\n`;
    });
    result += '\n';
  }
  
  if (examples.length > 0) {
    result += '💡 Örnekler:\n';
    examples.slice(0, 3).forEach((example, i) => {
      result += `${i + 1}) ${example}\n`;
    });
  } else {
    // Fallback to key sentences
    const sentences = extractSentences(t);
    const scoredSentences = scoreSentences(sentences);
    const keySentences = selectKeySentences(scoredSentences, 300);
    
    result += '📝 Ana Noktalar:\n';
    keySentences.slice(0, 3).forEach((sentence, i) => {
      result += `${i + 1}) ${sentence.text}\n`;
    });
  }
  
  return result.slice(0, maxLength);
};

interface ScoredSentence {
  text: string;
  score: number;
  position: number;
}

function extractSentences(text: string): string[] {
  // Split by sentence endings, but be careful with abbreviations
  const sentences = text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 5) // Reduced threshold for shorter text
    .map(s => s.replace(/\s+/g, ' ')); // Normalize whitespace
  
  // If no sentences found, return the original text as a single sentence
  if (sentences.length === 0) {
    return [text.trim()];
  }
  
  return sentences;
}

// NeuroFlow Start - Enhanced Style Enhancements
function applyStyleEnhancements(text: string, learningStyle: string): string {
  let enhanced = text;
  
  // Base enhancements
  enhanced = enhanced
    .replace(/\b(javascript|js)\b/gi, '🚀 $1')
    .replace(/\b(öğrenme|learning)\b/gi, '📚 $1')
    .replace(/\b(başlangıç|beginning|start)\b/gi, '🎯 $1')
    .replace(/\b(önemli|important)\b/gi, '⭐ $1')
    .replace(/\b(örnek|example)\b/gi, '💡 $1')
    .replace(/\b(dikkat|attention)\b/gi, '⚠️ $1')
    .replace(/\b(sonuç|result)\b/gi, '📝 $1')
    .replace(/\b(programlama|programming)\b/gi, '💻 $1')
    .replace(/\b(kod|code)\b/gi, '🔧 $1')
    .replace(/\b(web|internet)\b/gi, '🌐 $1');
  
  // Style-specific enhancements
  switch (learningStyle) {
    case 'visual':
      enhanced = enhanced
        .replace(/\b(görsel|visual|diagram|chart|grafik)\b/gi, '👁️ $1')
        .replace(/\b(resim|image|picture)\b/gi, '🖼️ $1');
      break;
    case 'example':
      enhanced = enhanced
        .replace(/\b(örnek|example|vaka|case)\b/gi, '💡 $1')
        .replace(/\b(örneğin|for example)\b/gi, '💡 Örneğin');
      break;
    case 'bullet':
      enhanced = enhanced
        .replace(/\b(madde|item|point)\b/gi, '• $1')
        .replace(/\b(liste|list)\b/gi, '📋 $1');
      break;
    case 'narrative':
      enhanced = enhanced
        .replace(/\b(hikaye|story|narrative)\b/gi, '📖 $1')
        .replace(/\b(anlatı|tale)\b/gi, '📚 $1');
      break;
  }
  
  return enhanced;
}
// NeuroFlow End

// NeuroFlow Start - Enhanced Sentence Scoring
function scoreSentences(sentences: string[], learningStyle?: string, cognitiveLoad?: string): ScoredSentence[] {
  return sentences.map((sentence, index) => {
    let score = 0;
    
    // Position scoring (first and last sentences are often important)
    if (index === 0) score += 20;
    if (index === sentences.length - 1) score += 15;
    if (index < 3) score += 10; // First few sentences
    
    // Length scoring (medium length sentences are often most informative)
    const length = sentence.length;
    if (length > 50 && length < 200) score += 15;
    else if (length > 30 && length < 300) score += 10;
    else if (length > 20) score += 5;
    
    // NeuroFlow: Adjust scoring based on cognitive load
    if (cognitiveLoad === 'overload') {
      // Prefer shorter, simpler sentences
      if (length < 100) score += 10;
      if (length > 200) score -= 5;
    } else if (cognitiveLoad === 'chill') {
      // Can handle longer, more complex sentences
      if (length > 150) score += 5;
    }
    
    // Keyword scoring
    const keywords = [
      'ana', 'temel', 'önemli', 'kritik', 'asıl', 'başlıca', 'öncelikle',
      'sonuç', 'özet', 'genel', 'tüm', 'her', 'bütün', 'main', 'key',
      'important', 'primary', 'essential', 'critical', 'main', 'major'
    ];
    
    const lowerSentence = sentence.toLowerCase();
    keywords.forEach(keyword => {
      if (lowerSentence.includes(keyword)) score += 5;
    });
    
    // NeuroFlow: Style-specific keyword scoring
    if (learningStyle === 'visual') {
      const visualKeywords = ['görsel', 'visual', 'diagram', 'chart', 'grafik', 'resim', 'image'];
      visualKeywords.forEach(keyword => {
        if (lowerSentence.includes(keyword)) score += 8;
      });
    } else if (learningStyle === 'example') {
      const exampleKeywords = ['örnek', 'example', 'vaka', 'case', 'örneğin', 'for example'];
      exampleKeywords.forEach(keyword => {
        if (lowerSentence.includes(keyword)) score += 8;
      });
    }
    
    // Question words (often indicate important information)
    if (/^(ne|neden|nasıl|kim|ne zaman|nerede|hangi|what|why|how|who|when|where|which)/i.test(sentence)) {
      score += 10;
    }
    
    // Numbers and statistics (often important)
    if (/\d+/.test(sentence)) score += 5;
    
    // Capitalized words (proper nouns, often important)
    const capitalizedWords = (sentence.match(/[A-ZÇĞIİÖŞÜ][a-zçğıiöşü]+/g) || []).length;
    score += Math.min(capitalizedWords * 2, 10);
    
    return {
      text: sentence,
      score,
      position: index
    };
  });
}
// NeuroFlow End

function selectKeySentences(scoredSentences: ScoredSentence[], maxLength: number): ScoredSentence[] {
  // Sort by score (descending)
  const sorted = [...scoredSentences].sort((a, b) => b.score - a.score);
  
  const selected: ScoredSentence[] = [];
  let currentLength = 0;
  
  for (const sentence of sorted) {
    if (currentLength + sentence.text.length <= maxLength) {
      selected.push(sentence);
      currentLength += sentence.text.length;
    }
  }
  
  // If no sentences selected, take the first few sentences
  if (selected.length === 0 && scoredSentences.length > 0) {
    const firstSentences = scoredSentences.slice(0, Math.min(3, scoredSentences.length));
    return firstSentences;
  }
  
  // Sort back by original position to maintain flow
  return selected.sort((a, b) => a.position - b.position);
}

// NeuroFlow Start - Enhanced Structured Summary
function createStructuredSummary(sentences: ScoredSentence[], originalText: string, learningStyle?: string): string {
  if (sentences.length === 0) return originalText.slice(0, 800);
  
  // NeuroFlow: Create structured summary based on learning style
  switch (learningStyle) {
    case 'visual':
      return createVisualSummary(sentences, originalText);
    case 'example':
      return createExampleSummary(sentences, originalText);
    case 'bullet':
      return createBulletSummary(sentences, originalText);
    case 'narrative':
      return createNarrativeSummary(sentences, originalText);
    case 'simplified':
      return createSimplifiedSummary(sentences, originalText);
    default:
      return createDefaultSummary(sentences, originalText);
  }
}

function createVisualSummary(_sentences: ScoredSentence[], originalText: string): string {
  const concepts = extractKeyConcepts(originalText);
  const examples = extractExamples(originalText);
  
  let summary = '👁️ Ana Görsel Kavramlar:\n\n';
  
  if (concepts.length > 0) {
    summary += '🔑 Temel Kavramlar:\n';
    concepts.slice(0, 3).forEach((concept, i) => {
      summary += `${i + 1}) ${concept}\n`;
    });
    summary += '\n';
  }
  
  if (examples.length > 0) {
    summary += '💡 Görsel Örnekler:\n';
    examples.slice(0, 2).forEach((example, i) => {
      summary += `${i + 1}) ${example}\n`;
    });
  }
  
  return summary;
}

function createExampleSummary(sentences: ScoredSentence[], originalText: string): string {
  const examples = extractExamples(originalText);
  
  let summary = '💡 Örnekler ve Uygulamalar:\n\n';
  
  if (examples.length > 0) {
    examples.slice(0, 4).forEach((example, i) => {
      summary += `📌 Örnek ${i + 1}: ${example}\n\n`;
    });
  } else {
    summary += '📝 Ana Noktalar:\n';
    sentences.slice(0, 3).forEach((sentence, i) => {
      summary += `${i + 1}) ${sentence.text}\n`;
    });
  }
  
  return summary;
}

function createBulletSummary(sentences: ScoredSentence[], _originalText: string): string {
  let summary = '📋 Ana Noktalar:\n\n';
  
  sentences.slice(0, 5).forEach((sentence) => {
    summary += `• ${sentence.text}\n`;
  });
  
  return summary;
}

function createNarrativeSummary(sentences: ScoredSentence[], _originalText: string): string {
  let summary = '📖 Hikaye ve Bağlam:\n\n';
  
  // Try to maintain narrative flow
  const firstSentence = sentences[0];
  const lastSentence = sentences[sentences.length - 1];
  const middleSentences = sentences.slice(1, -1);
  
  summary += firstSentence.text;
  
  if (middleSentences.length > 0) {
    summary += ' ' + middleSentences.map(s => s.text).join(' ');
  }
  
  if (lastSentence && lastSentence !== firstSentence) {
    summary += ' ' + lastSentence.text;
  }
  
  return summary;
}

function createSimplifiedSummary(sentences: ScoredSentence[], _originalText: string): string {
  let summary = '🎯 Basitleştirilmiş Özet:\n\n';
  
  // Take only the most important sentences
  const keySentences = sentences.slice(0, 3);
  keySentences.forEach((sentence, i) => {
    summary += `${i + 1}) ${sentence.text}\n`;
  });
  
  return summary;
}

function createDefaultSummary(sentences: ScoredSentence[], _originalText: string): string {
  // Try to maintain some structure
  const firstSentence = sentences[0];
  const lastSentence = sentences[sentences.length - 1];
  const middleSentences = sentences.slice(1, -1);
  
  let summary = firstSentence.text;
  
  if (middleSentences.length > 0) {
    summary += ' ' + middleSentences.map(s => s.text).join(' ');
  }
  
  if (lastSentence && lastSentence !== firstSentence) {
    summary += ' ' + lastSentence.text;
  }
  
  return summary;
}
// NeuroFlow End

function extractExamples(text: string): string[] {
  const examples: string[] = [];
  
  // Look for example patterns
  const examplePatterns = [
    /örneğin[:\s]+([^.!?]+[.!?])/gi,
    /örnek[:\s]+([^.!?]+[.!?])/gi,
    /mesela[:\s]+([^.!?]+[.!?])/gi,
    /for example[:\s]+([^.!?]+[.!?])/gi,
    /for instance[:\s]+([^.!?]+[.!?])/gi,
    /such as[:\s]+([^.!?]+[.!?])/gi
  ];
  
  examplePatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach(match => {
        const example = match.replace(/^(örneğin|örnek|mesela|for example|for instance|such as)[:\s]+/i, '').trim();
        if (example.length > 10) {
          examples.push(example);
        }
      });
    }
  });
  
  return examples.slice(0, 5); // Limit to 5 examples
}

function extractKeyConcepts(text: string): string[] {
  const concepts: string[] = [];
  
  // Look for concept patterns
  const conceptPatterns = [
    /(?:ana|temel|önemli|kritik|asıl|başlıca)\s+([a-zçğıiöşü\s]+)/gi,
    /(?:main|key|primary|essential|critical|major)\s+([a-z\s]+)/gi,
    /([A-ZÇĞIİÖŞÜ][a-zçğıiöşü]+(?:\s+[A-ZÇĞIİÖŞÜ][a-zçğıiöşü]+)*)/g
  ];
  
  conceptPatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach(match => {
        const concept = match.replace(/^(ana|temel|önemli|kritik|asıl|başlıca|main|key|primary|essential|critical|major)\s+/i, '').trim();
        if (concept.length > 3 && concept.length < 50) {
          concepts.push(concept);
        }
      });
    }
  });
  
  // Remove duplicates and limit
  return [...new Set(concepts)].slice(0, 5);
}
