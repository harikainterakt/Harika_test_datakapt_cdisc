import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { CloudUpload, FileText, X, Check } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FileUploadProps {
  projectId: string;
  onUploadComplete?: (file: any) => void;
  acceptedFileTypes?: string[];
  maxFileSize?: number;
  multiple?: boolean;
}

interface UploadingFile {
  file: File;
  progress: number;
  status: "uploading" | "complete" | "error";
  id: string;
}

export default function FileUpload({ 
  projectId, 
  onUploadComplete, 
  acceptedFileTypes = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv"],
  maxFileSize = 10 * 1024 * 1024, // 10MB
  multiple = false 
}: FileUploadProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const selectedFiles = Array.from(files);
    
    // Validate files
    for (const file of selectedFiles) {
      if (file.size > maxFileSize) {
        toast({
          title: "File too large",
          description: `${file.name} is larger than 10MB`,
          variant: "destructive",
        });
        return;
      }
    }

    // Start uploading
    selectedFiles.forEach(uploadFile);
  };

  const uploadFile = async (file: File) => {
    const uploadId = Math.random().toString(36).substr(2, 9);
    const uploadingFile: UploadingFile = {
      file,
      progress: 0,
      status: "uploading",
      id: uploadId,
    };

    setUploadingFiles(prev => [...prev, uploadingFile]);

    try {
      const formData = new FormData();
      formData.append("file", file);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadingFiles(prev => 
          prev.map(f => 
            f.id === uploadId 
              ? { ...f, progress: Math.min(f.progress + 10, 90) }
              : f
          )
        );
      }, 200);

      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      
      clearInterval(progressInterval);
      
      setUploadingFiles(prev => 
        prev.map(f => 
          f.id === uploadId 
            ? { ...f, progress: 100, status: "complete" }
            : f
        )
      );

      toast({
        title: "Upload successful",
        description: `${file.name} has been uploaded successfully`,
      });

      onUploadComplete?.(result);
    } catch (error) {
      setUploadingFiles(prev => 
        prev.map(f => 
          f.id === uploadId 
            ? { ...f, status: "error" }
            : f
        )
      );

      toast({
        title: "Upload failed",
        description: `Failed to upload ${file.name}`,
        variant: "destructive",
      });
    }
  };

  const removeFile = (id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            isDragOver 
              ? "border-clinical-blue bg-clinical-blue/10" 
              : "border-muted-foreground/25 hover:border-clinical-blue"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <CloudUpload className="mx-auto h-12 w-12 text-clinical-slate mb-4" />
          <p className="text-clinical-text font-medium mb-2">
            Drop files here or click to browse
          </p>
          <p className="text-sm text-clinical-slate mb-4">
            Supported formats: {acceptedFileTypes.join(", ")}
          </p>
          <p className="text-sm text-clinical-slate mb-4">
            Maximum file size: {Math.round(maxFileSize / 1024 / 1024)}MB
          </p>
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="clinical-btn-primary"
          >
            Select Files
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={acceptedFileTypes.join(",")}
            multiple={multiple}
            onChange={(e) => handleFileSelect(e.target.files)}
          />
        </div>

        {uploadingFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadingFiles.map((uploadingFile) => (
              <div
                key={uploadingFile.id}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center space-x-2 flex-1">
                  <FileText className="h-5 w-5 text-clinical-blue" />
                  <div className="flex-1">
                    <span className="text-sm font-medium">{uploadingFile.file.name}</span>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-clinical-slate">
                        {(uploadingFile.file.size / 1024 / 1024).toFixed(1)} MB
                      </span>
                      {uploadingFile.status === "uploading" && (
                        <Progress value={uploadingFile.progress} className="flex-1 h-1" />
                      )}
                      {uploadingFile.status === "complete" && (
                        <Check className="h-4 w-4 text-clinical-success" />
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(uploadingFile.id)}
                  className="text-clinical-slate hover:text-clinical-text"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
