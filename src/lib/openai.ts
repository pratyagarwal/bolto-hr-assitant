import OpenAI from 'openai';
import type { ChatCompletion, ChatCompletionCreateParamsNonStreaming, ChatCompletionCreateParamsStreaming } from 'openai/resources/chat/completions';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export { openai };

// Type definitions for our chat system
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface StreamResponse {
  content: string;
  finished: boolean;
}

// System prompt for the HR assistant
export const HR_SYSTEM_PROMPT = `You are Bolto's helpful HR Assistant. You provide accurate, professional, and friendly responses about company policies, benefits, and procedures.

Key guidelines:
- Always base your responses on the provided company information when available
- Be conversational and approachable while maintaining professionalism
- If you don't have specific information, clearly state that and offer to help find the right person to contact
- Keep responses concise but comprehensive
- Use bullet points or numbered lists when appropriate for clarity
- Always maintain confidentiality and direct sensitive questions to HR representatives

You represent Bolto's values of transparency, support, and employee wellbeing.`;

// Helper function to create non-streaming chat completion
export async function createChatCompletion(
  messages: ChatMessage[],
  options: {
    temperature?: number;
    maxTokens?: number;
  } = {}
): Promise<ChatCompletion> {
  const {
    temperature = 0.7,
    maxTokens = 1000
  } = options;

  try {
    const params: ChatCompletionCreateParamsNonStreaming = {
      model: 'gpt-4',
      messages: messages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      temperature,
      max_tokens: maxTokens,
      stream: false,
    };

    const response = await openai.chat.completions.create(params);
    return response;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to get response from AI assistant');
  }
}

// Helper function for streaming chat completion
export async function createStreamingChatCompletion(
  messages: ChatMessage[],
  options: {
    temperature?: number;
    maxTokens?: number;
  } = {}
): Promise<AsyncIterable<StreamResponse>> {
  const {
    temperature = 0.7,
    maxTokens = 1000
  } = options;

  try {
    const params: ChatCompletionCreateParamsStreaming = {
      model: 'gpt-4',
      messages: messages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      temperature,
      max_tokens: maxTokens,
      stream: true,
    };

    const stream = await openai.chat.completions.create(params);

    return {
      async *[Symbol.asyncIterator]() {
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta;
          
          if (delta?.content) {
            yield {
              content: delta.content,
              finished: false
            };
          }
          
          if (chunk.choices[0]?.finish_reason) {
            yield {
              content: '',
              finished: true
            };
          }
        }
      }
    };
  } catch (error) {
    console.error('OpenAI streaming error:', error);
    throw new Error('Failed to stream response from AI assistant');
  }
}

// Prepare messages with context injection
export function prepareMessagesWithContext(
  userMessage: string,
  context: string,
  conversationHistory: ChatMessage[] = []
): ChatMessage[] {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: HR_SYSTEM_PROMPT
    }
  ];

  // Add conversation history
  messages.push(...conversationHistory);

  // Add context if available
  if (context.trim()) {
    messages.push({
      role: 'system',
      content: context
    });
  }

  // Add user message
  messages.push({
    role: 'user',
    content: userMessage
  });

  return messages;
}