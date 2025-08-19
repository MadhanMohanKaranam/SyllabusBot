import type { Message } from "@shared/schema";

interface MessageBubbleProps {
  message: Message;
  timestamp: string;
}

export default function MessageBubble({ message, timestamp }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end" data-testid={`message-${message.id}`}>
        <div className="max-w-3xl">
          <div className="bg-chatgpt-green text-white rounded-lg px-4 py-3">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="text-xs text-gray-500 mt-1 text-right">{timestamp}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start" data-testid={`message-${message.id}`}>
      <div className="max-w-3xl">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <div className="text-gray-600 text-sm">🤖</div>
          </div>
          <div className="bg-chatgpt-light border border-chatgpt-border rounded-lg px-4 py-3">
            <div className="text-gray-900 whitespace-pre-wrap">{message.content}</div>
          </div>
        </div>
        <div className="text-xs text-gray-500 mt-1 ml-11">{timestamp}</div>
      </div>
    </div>
  );
}
