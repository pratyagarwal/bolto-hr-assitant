import ChatWidget from '@/components/chat/ChatWidget';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-semibold text-gray-800 mb-4" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
          Bolto HR Assistant
        </h1>
        <p className="text-lg text-gray-600 mb-8" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
          AI-powered HR support for your workplace questions
        </p>
        <div className="text-sm text-gray-500" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
          Click the chat button in the bottom right corner →
        </div>
      </div>
      <ChatWidget />
    </div>
  );
}
