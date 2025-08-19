import { Button } from "@/components/ui/button";
import { Trash2, Plus, Upload, FileText, File } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Chat, UploadedFile } from "@shared/schema";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  chats: Chat[];
  files: UploadedFile[];
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onUpload: () => void;
  onDeleteChat: () => void;
  onDeleteFile: () => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  chats,
  files,
  currentChatId,
  onSelectChat,
  onNewChat,
  onUpload,
  onDeleteChat,
  onDeleteFile,
}: SidebarProps) {
  const { toast } = useToast();

  const deleteChatMutation = useMutation({
    mutationFn: (chatId: string) => apiRequest("DELETE", `/api/chats/${chatId}`),
    onSuccess: () => {
      onDeleteChat();
      toast({ title: "Chat deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete chat", variant: "destructive" });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: (fileId: string) => apiRequest("DELETE", `/api/files/${fileId}`),
    onSuccess: () => {
      onDeleteFile();
      toast({ title: "File deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete file", variant: "destructive" });
    },
  });

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      return hours === 0 ? "Just now" : `${hours}h ago`;
    } else if (days === 1) {
      return "1 day ago";
    } else {
      return `${days} days ago`;
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return <File className="h-4 w-4 text-red-400" />;
    if (mimeType.includes('word')) return <FileText className="h-4 w-4 text-blue-400" />;
    return <FileText className="h-4 w-4 text-gray-400" />;
  };

  return (
    <div 
      className={`fixed md:relative w-64 bg-chatgpt-dark text-white h-full z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-gray-600">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold">Syllabus ChatBot</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="md:hidden text-gray-400 hover:text-white"
              data-testid="button-close-sidebar"
            >
              ×
            </Button>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-4">
          <Button
            onClick={onNewChat}
            className="w-full bg-chatgpt-green hover:bg-green-600 text-white"
            data-testid="button-new-chat"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Chat
          </Button>
        </div>

        {/* Upload Button */}
        <div className="px-4 mb-4">
          <Button
            onClick={onUpload}
            variant="secondary"
            className="w-full bg-gray-700 hover:bg-gray-600 text-white"
            data-testid="button-upload-syllabus"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Syllabus
          </Button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-4">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Recent Chats</h3>
          <div className="space-y-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`group p-3 rounded-lg cursor-pointer transition-colors hover:bg-gray-700 ${
                  currentChatId === chat.id ? 'bg-gray-700' : ''
                }`}
                onClick={() => onSelectChat(chat.id)}
                data-testid={`chat-item-${chat.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{chat.title}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      {formatDate(new Date(chat.createdAt))}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChatMutation.mutate(chat.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 h-6 w-6 p-0"
                    data-testid={`button-delete-chat-${chat.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
            {chats.length === 0 && (
              <div className="text-sm text-gray-500 text-center py-4">
                No chats yet. Start a new conversation!
              </div>
            )}
          </div>
        </div>

        {/* Files Section */}
        <div className="p-4 border-t border-gray-600">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Uploaded Files</h3>
          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="group flex items-center space-x-2 text-sm"
                data-testid={`file-item-${file.id}`}
              >
                {getFileIcon(file.mimeType)}
                <span className="truncate flex-1">{file.originalName}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteFileMutation.mutate(file.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 h-4 w-4 p-0"
                  data-testid={`button-delete-file-${file.id}`}
                >
                  <Trash2 className="h-2 w-2" />
                </Button>
              </div>
            ))}
            {files.length === 0 && (
              <div className="text-xs text-gray-500 text-center py-2">
                No files uploaded yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
