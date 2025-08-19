import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Menu, Trash2, MoreVertical, GraduationCap, Paperclip, Send } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import MessageBubble from "@/components/ui/message-bubble";
import type { Chat, Message } from "@shared/schema";

interface ChatAreaProps {
  currentChat: Chat | undefined;
  messages: Message[];
  onToggleSidebar: () => void;
  onUpload: () => void;
  onMessageSent: () => void;
  onNewChat: () => void;
}

export default function ChatArea({
  currentChat,
  messages,
  onToggleSidebar,
  onUpload,
  onMessageSent,
  onNewChat,
}: ChatAreaProps) {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const createChatMutation = useMutation({
    mutationFn: async (title: string) => {
      const response = await apiRequest("POST", "/api/chats", { title });
      return response.json();
    },
    onSuccess: (newChat) => {
      return newChat;
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ chatId, content }: { chatId: string; content: string }) => {
      const response = await apiRequest("POST", `/api/chats/${chatId}/messages`, { content });
      return response.json();
    },
    onSuccess: () => {
      onMessageSent();
      setMessage("");
      setIsTyping(false);
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
      setIsTyping(false);
    },
  });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + 'px';
    }
  }, [message]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    let chatId = currentChat?.id;

    // Create new chat if none exists
    if (!chatId) {
      setIsTyping(true);
      try {
        const newChat = await createChatMutation.mutateAsync("New Conversation");
        chatId = newChat.id;
      } catch (error) {
        toast({ title: "Failed to create chat", variant: "destructive" });
        setIsTyping(false);
        return;
      }
    }

    setIsTyping(true);
    sendMessageMutation.mutate({ chatId: chatId!, content: message });
  };

  const handleSampleQuestion = (question: string) => {
    setMessage(question);
    handleSubmit({ preventDefault: () => {} } as React.FormEvent);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date));
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <header className="bg-white border-b border-chatgpt-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleSidebar}
            className="md:hidden text-gray-600 hover:text-gray-900"
            data-testid="button-toggle-sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h2 className="text-lg font-semibold text-gray-900">
            {currentChat?.title || "Syllabus Assistant"}
          </h2>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onNewChat}
            className="text-gray-600 hover:text-gray-900"
            data-testid="button-clear-chat"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-900"
            data-testid="button-more-options"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto">
        {!currentChat || messages.length === 0 ? (
          /* Welcome State */
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <div className="max-w-md">
              <div className="w-16 h-16 bg-chatgpt-green rounded-full flex items-center justify-center mx-auto mb-6">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Welcome to Syllabus ChatBot
              </h2>
              <p className="text-gray-600 mb-6">
                Upload your syllabus documents and start asking questions about your course content, assignments, and schedules.
              </p>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <Button
                  variant="outline"
                  onClick={onUpload}
                  className="p-4 h-auto flex flex-col items-start text-left"
                  data-testid="button-welcome-upload"
                >
                  <div className="text-chatgpt-green mb-2">📁</div>
                  <div className="font-medium text-gray-900">Upload Syllabus</div>
                  <div className="text-sm text-gray-600">Add DOC, DOCX, or TXT files</div>
                </Button>
                <Button
                  variant="outline"
                  className="p-4 h-auto flex flex-col items-start text-left"
                  data-testid="button-welcome-questions"
                >
                  <div className="text-blue-500 mb-2">❓</div>
                  <div className="font-medium text-gray-900">Ask Questions</div>
                  <div className="text-sm text-gray-600">Get answers about course content</div>
                </Button>
              </div>

              {/* Sample Questions */}
              <div className="text-left">
                <h3 className="font-medium text-gray-900 mb-3">Try asking:</h3>
                <div className="space-y-2">
                  <Button
                    variant="ghost"
                    onClick={() => handleSampleQuestion("What are the assignment deadlines for this course?")}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 h-auto justify-start"
                    data-testid="button-sample-question-deadlines"
                  >
                    "What are the assignment deadlines for this course?"
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleSampleQuestion("What topics will be covered in the midterm exam?")}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 h-auto justify-start"
                    data-testid="button-sample-question-midterm"
                  >
                    "What topics will be covered in the midterm exam?"
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleSampleQuestion("What are the required textbooks for this class?")}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 h-auto justify-start"
                    data-testid="button-sample-question-textbooks"
                  >
                    "What are the required textbooks for this class?"
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Messages */
          <div className="p-4 space-y-4">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                timestamp={formatTime(new Date(msg.timestamp))}
              />
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <div className="w-4 h-4 text-gray-600">🤖</div>
                  </div>
                  <div className="bg-chatgpt-light border border-chatgpt-border rounded-lg px-4 py-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-chatgpt-border bg-white p-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex items-end space-x-3">
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask a question about your syllabus..."
                className="resize-none border border-chatgpt-border rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-chatgpt-green focus:border-transparent max-h-32"
                rows={1}
                data-testid="input-message"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onUpload}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 h-6 w-6 p-0"
                data-testid="button-attach"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </div>
            <Button
              type="submit"
              disabled={!message.trim() || sendMessageMutation.isPending}
              className="bg-chatgpt-green hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg"
              data-testid="button-send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
