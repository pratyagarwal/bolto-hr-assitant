import ChatWidget from '@/components/chat/ChatWidget';
import BoltoAvatar from '@/components/chat/BoltoAvatar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Bolto Logo */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none">
        <BoltoAvatar size={600} />
      </div>
      
      <div className="text-center relative z-10">
        <div className="mb-6 flex justify-center">
          <BoltoAvatar size={80} />
        </div>
        <h1 className="text-4xl font-semibold text-gray-800 mb-4" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
          Bolto HR Assistant
        </h1>
        <p className="text-lg text-gray-600 mb-8" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
          AI-powered HR support for your workplace questions
        </p>
      </div>
      
      <ChatWidget />
    </div>
  );
}
