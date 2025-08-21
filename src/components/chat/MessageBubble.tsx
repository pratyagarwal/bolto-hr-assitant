'use client';

interface MessageBubbleProps {
  message: string;
  isUser: boolean;
  time: string;
  sender?: {
    name: string;
    role: string;
    avatar: string;
  };
  showTail?: boolean;
}

export default function MessageBubble({ message, isUser, time, sender, showTail = true }: MessageBubbleProps) {
  if (isUser) {
    return (
      <div className="flex items-end justify-end mb-2">
        <div className="max-w-xs">
          {/* Message content */}
          <div 
            className="px-3 py-2 rounded-lg"
            style={{ 
              backgroundColor: '#007AFF',
              borderRadius: '18px 18px 4px 18px'
            }}
          >
            <p 
              className="text-white"
              style={{
                fontFamily: 'var(--font-inter), Inter, sans-serif',
                fontSize: '14px',
                lineHeight: '20px',
                fontWeight: 400,
                margin: 0
              }}
            >
              {message}
            </p>
            <div className="mt-1 text-right">
              <span 
                className="text-white opacity-75"
                style={{
                  fontFamily: 'var(--font-inter), Inter, sans-serif',
                  fontSize: '12px',
                  lineHeight: '14px',
                  fontWeight: 400
                }}
              >
                {time}
              </span>
              {/* Read receipt checkmarks */}
              <svg width="16" height="8" viewBox="0 0 16 8" fill="none" className="inline ml-1">
                <path d="M1 4L4 7L7 1" stroke="rgba(255,255,255,0.7)" strokeWidth="1" fill="none"/>
                <path d="M6 4L9 7L12 1" stroke="rgba(255,255,255,0.7)" strokeWidth="1" fill="none"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Other user message
  return (
    <div className="flex items-start mb-4 gap-2">
      {/* Avatar */}
      <div className="w-8 h-8 relative flex-shrink-0">
        <div 
          className="w-8 h-8 rounded-full border-2"
          style={{ 
            backgroundColor: sender?.avatar || '#F2F2F7',
            borderColor: 'rgba(30, 30, 30, 0.1)'
          }}
        ></div>
        {/* Online indicator */}
        <div 
          className="absolute w-2.5 h-2.5 rounded-full border"
          style={{
            backgroundColor: '#34C759',
            borderColor: '#FFFFFF',
            borderWidth: '1.25px',
            bottom: '0px',
            right: '0px'
          }}
        ></div>
      </div>

      {/* Message bubble */}
      <div className="flex flex-col max-w-xs">
        {/* Sender info */}
        {sender && (
          <div className="flex flex-row items-center gap-2 mb-1">
            <span 
              style={{
                fontFamily: 'var(--font-inter), Inter, sans-serif',
                fontSize: '14px',
                lineHeight: '18px',
                fontWeight: 600,
                color: '#2C2C2E'
              }}
            >
              {sender.name}
            </span>
            <span 
              style={{
                fontFamily: 'var(--font-inter), Inter, sans-serif',
                fontSize: '12px',
                lineHeight: '14px',
                fontWeight: 400,
                color: '#666668'
              }}
            >
              {sender.role}
            </span>
          </div>
        )}

        {/* Message content */}
        <div 
          className="px-3 py-2 rounded-lg"
          style={{
            backgroundColor: '#F2F2F7',
            borderRadius: '6px'
          }}
        >
          <p 
            style={{
              fontFamily: 'var(--font-inter), Inter, sans-serif',
              fontSize: '14px',
              lineHeight: '20px',
              fontWeight: 400,
              color: '#2C2C2E',
              margin: 0
            }}
          >
            {message}
          </p>
          <div className="mt-1">
            <span 
              style={{
                fontFamily: 'var(--font-inter), Inter, sans-serif',
                fontSize: '12px',
                lineHeight: '14px',
                fontWeight: 400,
                color: '#666668'
              }}
            >
              {time}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}