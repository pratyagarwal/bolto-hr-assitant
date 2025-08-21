import hrPolicies from '@/data/hr-policies.json';
import benefits from '@/data/benefits.json';
import procedures from '@/data/procedures.json';

// Types for our knowledge base structure
interface KnowledgeItem {
  title: string;
  content: string;
  keywords: string[];
  source: 'policies' | 'benefits' | 'procedures';
}

interface SearchResult {
  relevantContent: KnowledgeItem[];
  contextSummary: string;
}

/**
 * Load and combine all knowledge base data
 */
function loadKnowledgeBase(): KnowledgeItem[] {
  const knowledgeBase: KnowledgeItem[] = [];

  // Load HR policies
  Object.entries(hrPolicies.policies).forEach(([key, policy]) => {
    knowledgeBase.push({
      title: policy.title,
      content: policy.content,
      keywords: policy.keywords,
      source: 'policies'
    });
  });

  // Load benefits
  Object.entries(benefits.benefits).forEach(([key, benefit]) => {
    knowledgeBase.push({
      title: benefit.title,
      content: benefit.content,
      keywords: benefit.keywords,
      source: 'benefits'
    });
  });

  // Load procedures
  Object.entries(procedures.procedures).forEach(([key, procedure]) => {
    knowledgeBase.push({
      title: procedure.title,
      content: procedure.content,
      keywords: procedure.keywords,
      source: 'procedures'
    });
  });

  return knowledgeBase;
}

/**
 * Extract keywords from user query and normalize them
 */
function extractKeywords(query: string): string[] {
  // Convert to lowercase and split into words
  const words = query.toLowerCase()
    .replace(/[^\w\s]/g, '') // Remove punctuation
    .split(/\s+/)
    .filter(word => word.length > 2); // Filter out short words

  // Common HR-related stop words to ignore
  const stopWords = new Set([
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one',
    'our', 'had', 'but', 'words', 'not', 'what', 'some', 'has', 'look', 'two', 'more',
    'write', 'see', 'him', 'could', 'make', 'like', 'into', 'time', 'very', 'when',
    'much', 'get', 'through', 'back', 'way', 'where', 'how', 'may', 'say', 'each',
    'which', 'she', 'use', 'its', 'now', 'find', 'long', 'down', 'day', 'did', 'get'
  ]);

  return words.filter(word => !stopWords.has(word));
}

/**
 * Calculate relevance score for a knowledge item based on keyword matches
 */
function calculateRelevanceScore(query: string, item: KnowledgeItem): number {
  const queryKeywords = extractKeywords(query);
  let score = 0;

  // Check exact keyword matches
  for (const keyword of item.keywords) {
    for (const queryWord of queryKeywords) {
      if (keyword.toLowerCase().includes(queryWord) || queryWord.includes(keyword.toLowerCase())) {
        score += 2; // Exact keyword match gets high score
      }
    }
  }

  // Check content matches
  const contentLower = item.content.toLowerCase();
  for (const queryWord of queryKeywords) {
    if (contentLower.includes(queryWord)) {
      score += 1; // Content match gets lower score
    }
  }

  // Check title matches (higher weight)
  const titleLower = item.title.toLowerCase();
  for (const queryWord of queryKeywords) {
    if (titleLower.includes(queryWord)) {
      score += 3; // Title match gets highest score
    }
  }

  return score;
}

/**
 * Search the knowledge base for relevant content
 */
export function searchKnowledge(query: string): SearchResult {
  const knowledgeBase = loadKnowledgeBase();
  
  // Calculate relevance scores for all items
  const scoredItems = knowledgeBase.map(item => ({
    item,
    score: calculateRelevanceScore(query, item)
  }));

  // Sort by relevance score and filter out irrelevant items
  const relevantItems = scoredItems
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3) // Return top 3 most relevant items
    .map(({ item }) => item);

  // Create context summary
  let contextSummary = '';
  if (relevantItems.length > 0) {
    contextSummary = `Based on Bolto's HR policies and procedures, here's what I found:\n\n`;
    contextSummary += relevantItems.map(item => `${item.title}: ${item.content}`).join('\n\n');
  }

  return {
    relevantContent: relevantItems,
    contextSummary
  };
}

/**
 * Get all available categories and topics for general inquiries
 */
export function getAvailableTopics(): string[] {
  const knowledgeBase = loadKnowledgeBase();
  return knowledgeBase.map(item => item.title);
}

/**
 * Get content by specific category
 */
export function getContentByCategory(category: 'policies' | 'benefits' | 'procedures'): KnowledgeItem[] {
  const knowledgeBase = loadKnowledgeBase();
  return knowledgeBase.filter(item => item.source === category);
}

/**
 * Check if query seems to be HR-related
 */
export function isHRRelatedQuery(query: string): boolean {
  const hrIndicators = [
    'hr', 'human resources', 'policy', 'benefit', 'insurance', 'vacation', 'pto', 'sick',
    'leave', 'time off', '401k', 'retirement', 'health', 'dental', 'vision', 'salary',
    'payroll', 'onboarding', 'performance', 'review', 'dress code', 'remote', 'work',
    'expense', 'reimbursement', 'training', 'development', 'maternity', 'paternity'
  ];

  const queryLower = query.toLowerCase();
  return hrIndicators.some(indicator => queryLower.includes(indicator));
}

/**
 * Format search results for LLM context injection
 */
export function formatContextForLLM(searchResult: SearchResult): string {
  if (searchResult.relevantContent.length === 0) {
    return "No specific company policies found for this query. Please provide general HR guidance.";
  }

  let context = "Here is relevant information from Bolto's HR policies and procedures:\n\n";
  
  searchResult.relevantContent.forEach((item, index) => {
    context += `${index + 1}. ${item.title}\n`;
    context += `${item.content}\n\n`;
  });

  context += "Please use this information to provide accurate, company-specific guidance.";
  
  return context;
}