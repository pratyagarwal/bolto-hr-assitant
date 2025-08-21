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
        <div className="flex flex-row items-center">
          {/* Message content */}
          <div 
            className="flex flex-row items-center" 
            style={{ 
              background: '#007AFF',
              borderRadius: showTail ? '6px 0px 0px 6px' : '6px',
              padding: '4px 0px 4px 8px'
            }}
          >
            <div className="flex flex-col justify-center items-start gap-1 px-3 py-2">
              <div className="flex flex-row justify-between items-end w-full">
                <div className="flex-1">
                  <p 
                    className="text-white"
                    style={{
                      fontFamily: 'var(--font-inter), Inter, sans-serif',
                      fontSize: '14px',
                      lineHeight: '20px',
                      fontWeight: 400
                    }}
                  >
                    {message}
                  </p>
                </div>
                <div className="flex flex-row items-end gap-1 ml-2">
                  <span 
                    className="text-white text-xs"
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
                  <div className="w-4 h-2 relative">
                    <svg width="16" height="8" viewBox="0 0 16 8" fill="none" className="absolute">
                      <path d="M1 4L4 7L7 1" stroke="#81E299" strokeWidth="1" fill="none"/>
                      <path d="M6 4L9 7L12 1" stroke="#81E299" strokeWidth="1" fill="none"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Message tail */}
          {showTail && (
            <div className="flex flex-col justify-center items-start h-full">
              <div className="w-4 h-3">
                <svg width="15" height="12" viewBox="0 0 15 12" fill="none">
                  <path d="M0 0H6V12C6 12 6 8 0 8V0Z" fill="#007AFF"/>
                  <path d="M6 0L14.72 11.12L6 12V0Z" fill="#007AFF"/>
                </svg>
              </div>
              <div className="w-2 h-5" style={{ background: '#007AFF' }}></div>
              <div className="w-2 h-2" style={{ background: '#007AFF' }}></div>
            </div>
          )}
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