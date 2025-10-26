export interface ExtractedContent {
  text: string;
  title: string;
  headings: string[];
  images: { src: string; alt: string; width?: number; height?: number }[];
  links: { text: string; href: string }[];
  metadata: {
    wordCount: number;
    readingTime: number;
    language: string;
    domain: string;
  };
}

export function extractMainText(): string {
  const content = extractStructuredContent();
  return content.text;
}

export function extractStructuredContent(): ExtractedContent {
  // Priority selectors for main content (ordered by importance)
  const mainSelectors = [
    'article',
    '[role="main"]',
    'main',
    '.content',
    '.post-content',
    '.entry-content',
    '.article-content',
    '.main-content',
    '#content',
    '.container .text',
    '.wrapper .text'
  ];

  let mainElement: Element | null = null;
  let bestScore = 0;

  // Find the best main content element
  for (const selector of mainSelectors) {
    const elements = document.querySelectorAll(selector);
    for (const el of elements) {
      const score = calculateContentScore(el);
      if (score > bestScore) {
        bestScore = score;
        mainElement = el;
      }
    }
  }

  // Fallback to body if no good main content found
  if (!mainElement || bestScore < 50) {
    mainElement = document.body;
  }

  // Extract structured content
  const text = cleanText(mainElement.textContent || '');
  const title = extractTitle();
  const headings = extractHeadings(mainElement);
  const images = extractImages(mainElement);
  const links = extractLinks(mainElement);
  
  // Calculate metadata
  const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
  const readingTime = Math.ceil(wordCount / 200); // 200 words per minute
  const language = document.documentElement.lang || 'en';
  const domain = window.location.hostname;

  return {
    text,
    title,
    headings,
    images,
    links,
    metadata: {
      wordCount,
      readingTime,
      language,
      domain
    }
  };
}

function calculateContentScore(element: Element): number {
  let score = 0;
  
  // Base score for element type
  const tagName = element.tagName.toLowerCase();
  if (tagName === 'article') score += 50;
  else if (tagName === 'main') score += 40;
  else if (element.getAttribute('role') === 'main') score += 45;
  else if (tagName === 'div' && element.className.includes('content')) score += 30;
  else score += 10;

  // Text length score (optimal range: 200-5000 characters)
  const textLength = element.textContent?.length || 0;
  if (textLength > 200 && textLength < 5000) score += 30;
  else if (textLength > 100 && textLength < 10000) score += 20;
  else if (textLength > 50) score += 10;

  // Paragraph density (more paragraphs = better content structure)
  const paragraphs = element.querySelectorAll('p').length;
  if (paragraphs > 3) score += 20;
  else if (paragraphs > 1) score += 10;

  // Heading structure
  const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6').length;
  if (headings > 0) score += 15;

  // Penalty for too many links (likely navigation)
  const links = element.querySelectorAll('a').length;
  const linkRatio = links / Math.max(textLength / 100, 1);
  if (linkRatio > 0.1) score -= 20; // Too many links

  // Penalty for too many images (likely gallery)
  const images = element.querySelectorAll('img').length;
  const imageRatio = images / Math.max(textLength / 200, 1);
  if (imageRatio > 0.05) score -= 15; // Too many images

  // Bonus for semantic elements
  if (element.querySelector('time')) score += 5;
  if (element.querySelector('address')) score += 5;
  if (element.querySelector('blockquote')) score += 10;

  return Math.max(0, score);
}

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ') // Multiple spaces to single
    .replace(/\n\s*\n/g, '\n') // Multiple newlines to single
    .replace(/^\s+|\s+$/g, '') // Trim
    .replace(/\s+([.!?])/g, '$1') // Remove space before punctuation
    .trim();
}

function extractTitle(): string {
  // Try multiple title sources
  const titleSelectors = [
    'h1',
    '.title',
    '.post-title',
    '.entry-title',
    '.article-title',
    '[data-title]'
  ];

  for (const selector of titleSelectors) {
    const element = document.querySelector(selector);
    if (element?.textContent?.trim()) {
      return element.textContent.trim();
    }
  }

  return document.title || '';
}

function extractHeadings(container: Element): string[] {
  const headings: string[] = [];
  const headingElements = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headingElements.forEach(heading => {
    const text = heading.textContent?.trim();
    if (text && text.length > 0) {
      headings.push(text);
    }
  });

  return headings;
}

function extractImages(container: Element): { src: string; alt: string; width?: number; height?: number }[] {
  const images: { src: string; alt: string; width?: number; height?: number }[] = [];
  const imgElements = container.querySelectorAll('img');
  
  imgElements.forEach(img => {
    const src = img.getAttribute('src') || '';
    const alt = img.getAttribute('alt') || '';
    const width = img.getAttribute('width') ? parseInt(img.getAttribute('width')!) : undefined;
    const height = img.getAttribute('height') ? parseInt(img.getAttribute('height')!) : undefined;
    
    if (src) {
      images.push({ src, alt, width, height });
    }
  });

  return images;
}

function extractLinks(container: Element): { text: string; href: string }[] {
  const links: { text: string; href: string }[] = [];
  const linkElements = container.querySelectorAll('a[href]');
  
  linkElements.forEach(link => {
    const text = link.textContent?.trim() || '';
    const href = link.getAttribute('href') || '';
    
    if (text && href && !href.startsWith('#')) {
      links.push({ text, href });
    }
  });

  return links;
}
