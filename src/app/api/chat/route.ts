import { NextRequest, NextResponse } from 'next/server';
import { createChatCompletion, prepareMessagesWithContext, type ChatMessage } from '@/lib/openai';
import { searchKnowledge, formatContextForLLM, isHRRelatedQuery } from '@/lib/knowledge';

interface ConversationHistoryItem {
  isUser: boolean;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, conversationHistory = [] } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      );
    }

    // Check if the query is HR-related
    const isHRQuery = isHRRelatedQuery(message);
    let context = '';

    if (isHRQuery) {
      // Search knowledge base for relevant context
      const searchResult = searchKnowledge(message);
      context = formatContextForLLM(searchResult);
    }

    // Convert conversation history to ChatMessage format
    const chatHistory: ChatMessage[] = conversationHistory.map((msg: ConversationHistoryItem) => ({
      role: msg.isUser ? 'user' : 'assistant',
      content: msg.message
    }));

    // Prepare messages for OpenAI
    const messages = prepareMessagesWithContext(
      message,
      context,
      chatHistory
    );

    // Get response from OpenAI (non-streaming)
    const response = await createChatCompletion(messages, {
      temperature: 0.7,
      maxTokens: 1000
    });

    const assistantMessage = response.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('No response generated');
    }

    return NextResponse.json({
      message: assistantMessage,
      timestamp: new Date().toISOString(),
      hasContext: context.length > 0
    });

  } catch (error) {
    console.error('Chat API error:', error);
    
    // Handle different types of errors
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'OpenAI API configuration error' },
          { status: 500 }
        );
      }
      
      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Too many requests. Please try again later.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    );
  }
}