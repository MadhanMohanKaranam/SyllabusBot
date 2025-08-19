import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import ChatArea from "@/components/chat-area";
import FileUploadModal from "@/components/file-upload-modal";
import type { Chat, Message, UploadedFile } from "@shared/schema";

export default function ChatPage() {
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Fetch chats
  const { data: chats = [], refetch: refetchChats } = useQuery<Chat[]>({
    queryKey: ["/api/chats"],
  });

  // Fetch messages for current chat
  const { data: messages = [], refetch: refetchMessages } = useQuery<Message[]>({
    queryKey: ["/api/chats", currentChatId, "messages"],
    enabled: !!currentChatId,
  });

  // Fetch uploaded files
  const { data: files = [], refetch: refetchFiles } = useQuery<UploadedFile[]>({
    queryKey: ["/api/files"],
  });

  // Get current chat
  const currentChat = chats.find(chat => chat.id === currentChatId);

  // Auto-select first chat or create new one if none exist
  useEffect(() => {
    if (chats.length > 0 && !currentChatId) {
      setCurrentChatId(chats[0].id);
    }
  }, [chats, currentChatId]);

  const handleNewChat = () => {
    setCurrentChatId(null);
  };

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
    setIsSidebarOpen(false);
  };

  const handleUploadComplete = () => {
    refetchFiles();
    setIsUploadModalOpen(false);
  };

  const handleMessageSent = () => {
    refetchMessages();
    refetchChats();
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Sidebar overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          data-testid="sidebar-overlay"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        chats={chats}
        files={files}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onUpload={() => setIsUploadModalOpen(true)}
        onDeleteChat={refetchChats}
        onDeleteFile={refetchFiles}
      />

      {/* Main content */}
      <ChatArea
        currentChat={currentChat}
        messages={messages}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onUpload={() => setIsUploadModalOpen(true)}
        onMessageSent={handleMessageSent}
        onNewChat={handleNewChat}
      />

      {/* File upload modal */}
      <FileUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  );
}
