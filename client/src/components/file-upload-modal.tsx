import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { X, CloudUpload, FileText, Trash2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete: () => void;
}

interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
}

export default function FileUploadModal({
  isOpen,
  onClose,
  onUploadComplete,
}: FileUploadModalProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Files uploaded successfully!" });
      onUploadComplete();
      handleClose();
    },
    onError: (error: Error) => {
      toast({ 
        title: "Upload failed", 
        description: error.message,
        variant: "destructive" 
      });
      // Reset file statuses
      setFiles(prev => prev.map(f => ({ ...f, status: 'error' as const })));
    },
  });

  const validateFile = (file: File): string | null => {
    const allowedTypes = [
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return 'Unsupported file type. Please upload DOC, DOCX, or TXT files.';
    }
    
    if (file.size > 10 * 1024 * 1024) {
      return 'File size must be less than 10MB.';
    }
    
    return null;
  };

  const addFiles = (newFiles: File[]) => {
    const validFiles: UploadFile[] = [];
    
    for (const file of newFiles) {
      const error = validateFile(file);
      if (error) {
        toast({ title: error, variant: "destructive" });
        continue;
      }
      
      // Check for duplicates
      if (files.some(f => f.file.name === file.name && f.file.size === file.size)) {
        toast({ title: `File "${file.name}" is already added`, variant: "destructive" });
        continue;
      }
      
      validFiles.push({
        file,
        id: Math.random().toString(36).substr(2, 9),
        progress: 0,
        status: 'pending'
      });
    }
    
    setFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleUpload = () => {
    if (files.length === 0) return;
    
    const formData = new FormData();
    files.forEach(f => {
      formData.append('files', f.file);
    });
    
    // Update all files to uploading status
    setFiles(prev => prev.map(f => ({ ...f, status: 'uploading' as const, progress: 50 })));
    
    uploadMutation.mutate(formData);
  };

  const handleClose = () => {
    setFiles([]);
    setIsDragOver(false);
    onClose();
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('word')) return '📝';
    return '📄';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Upload Syllabus
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-6 w-6 p-0"
              data-testid="button-close-upload-modal"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        {/* File Drop Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragOver 
              ? 'border-chatgpt-green bg-green-50' 
              : 'border-chatgpt-border hover:border-chatgpt-green'
          }`}
          data-testid="file-drop-zone"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 bg-chatgpt-light rounded-full flex items-center justify-center mx-auto">
              <CloudUpload className="h-6 w-6 text-chatgpt-green" />
            </div>
            <div>
              <p className="text-gray-900 font-medium">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-600">DOC, DOCX, TXT (Max 10MB)</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".doc,.docx,.txt"
            onChange={handleFileSelect}
            className="hidden"
            data-testid="file-input"
          />
        </div>

        {/* Upload Progress */}
        {uploadMutation.isPending && (
          <div>
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Uploading...</span>
              <span>Processing...</span>
            </div>
            <Progress value={75} className="w-full" />
          </div>
        )}

        {/* Files List */}
        {files.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-900">Selected Files:</h4>
            <div className="max-h-40 overflow-y-auto space-y-2">
              {files.map((uploadFile) => (
                <div
                  key={uploadFile.id}
                  className={`flex items-center justify-between p-2 rounded border ${
                    uploadFile.status === 'completed' ? 'bg-green-50 border-green-200' :
                    uploadFile.status === 'error' ? 'bg-red-50 border-red-200' :
                    uploadFile.status === 'uploading' ? 'bg-blue-50 border-blue-200' :
                    'bg-gray-50 border-gray-200'
                  }`}
                  data-testid={`file-item-${uploadFile.id}`}
                >
                  <div className="flex items-center space-x-2 flex-1 min-w-0">
                    <span className="text-lg">{getFileIcon(uploadFile.file.type)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{uploadFile.file.name}</div>
                      <div className="text-xs text-gray-500">{formatFileSize(uploadFile.file.size)}</div>
                    </div>
                  </div>
                  {uploadFile.status === 'uploading' && (
                    <div className="text-xs text-blue-600">Uploading...</div>
                  )}
                  {uploadFile.status === 'completed' && (
                    <div className="text-xs text-green-600">✓</div>
                  )}
                  {uploadFile.status === 'error' && (
                    <div className="text-xs text-red-600">Error</div>
                  )}
                  {uploadFile.status === 'pending' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(uploadFile.id)}
                      className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                      data-testid={`button-remove-file-${uploadFile.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid="button-cancel-upload"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || uploadMutation.isPending}
            className="bg-chatgpt-green hover:bg-green-600"
            data-testid="button-confirm-upload"
          >
            Upload Files
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
