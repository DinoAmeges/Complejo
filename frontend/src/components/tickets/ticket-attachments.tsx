'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Upload,
  FileText,
  Image,
  Film,
  File,
  Download,
  Trash2,
  Eye,
  X,
  Search,
  CloudUpload,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video' | 'other';
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  url: string;
}

interface TicketAttachmentsProps {
  ticketId: string;
}

const mockAttachments: Attachment[] = [
  {
    id: 'att-1',
    name: 'captura-error-netflix.png',
    type: 'image',
    size: '2.4 MB',
    uploadedBy: 'Carlos Méndez',
    uploadedAt: '08 jul 2026, 09:20',
    url: '#',
  },
  {
    id: 'att-2',
    name: 'factura-junio-2026.pdf',
    type: 'document',
    size: '156 KB',
    uploadedBy: 'Laura García',
    uploadedAt: '08 jul 2026, 10:35',
    url: '#',
  },
  {
    id: 'att-3',
    name: 'comprobante-pago.pdf',
    type: 'document',
    size: '89 KB',
    uploadedBy: 'Pedro Álvarez',
    uploadedAt: '08 jul 2026, 08:40',
    url: '#',
  },
  {
    id: 'att-4',
    name: 'video-problema-streaming.mp4',
    type: 'video',
    size: '15.2 MB',
    uploadedBy: 'Diego Herrera',
    uploadedAt: '06 jul 2026, 08:10',
    url: '#',
  },
  {
    id: 'att-5',
    name: 'screenshot-app-crash.jpg',
    type: 'image',
    size: '1.8 MB',
    uploadedBy: 'Valentina Díaz',
    uploadedAt: '08 jul 2026, 19:05',
    url: '#',
  },
];

const fileIcons: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  image: { icon: <Image className="h-5 w-5" />, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  document: { icon: <FileText className="h-5 w-5" />, color: 'text-red-500', bg: 'bg-red-500/10' },
  video: { icon: <Film className="h-5 w-5" />, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  other: { icon: <File className="h-5 w-5" />, color: 'text-gray-500', bg: 'bg-gray-500/10' },
};

export function TicketAttachments({ ticketId }: TicketAttachmentsProps) {
  const [attachments, setAttachments] = useState<Attachment[]>(mockAttachments);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewFile, setPreviewFile] = useState<Attachment | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const filteredAttachments = attachments.filter((att) =>
    att.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    // Simular upload
    const files = Array.from(e.dataTransfer.files);
    files.forEach((file) => {
      const newAtt: Attachment = {
        id: `att-${Date.now()}`,
        name: file.name,
        type: file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : file.type === 'application/pdf' ? 'document' : 'other',
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        uploadedBy: 'Admin',
        uploadedAt: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        url: '#',
      };
      setAttachments((prev) => [...prev, newAtt]);
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">
              Archivos adjuntos ({attachments.length})
            </CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar archivos..."
                className="pl-8 h-8 w-48 text-xs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Upload Zone */}
          <div
            className={cn(
              'border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer',
              dragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
            )}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <CloudUpload className="h-6 w-6 mx-auto text-muted-foreground mb-1" />
            <p className="text-xs text-muted-foreground">
              Arrastra archivos o{' '}
              <span className="text-primary cursor-pointer hover:underline">selecciona</span>
            </p>
          </div>

          {/* File List */}
          <div className="space-y-2">
            {filteredAttachments.map((att) => {
              const fileConfig = fileIcons[att.type];
              return (
                <div
                  key={att.id}
                  className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors group"
                >
                  <div className={cn('p-2 rounded-lg', fileConfig.bg)}>
                    <div className={fileConfig.color}>{fileConfig.icon}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{att.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {att.size} · {att.uploadedBy} · {att.uploadedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setPreviewFile(att)}>
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(att.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}

            {filteredAttachments.length === 0 && (
              <div className="text-center py-6">
                <File className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No se encontraron archivos</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-sm">{previewFile?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center bg-muted rounded-lg p-8 min-h-[300px]">
            {previewFile?.type === 'image' ? (
              <div className="text-center">
                <Image className="h-16 w-16 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Vista previa de imagen</p>
              </div>
            ) : previewFile?.type === 'video' ? (
              <div className="text-center">
                <Film className="h-16 w-16 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Reproductor de video</p>
              </div>
            ) : (
              <div className="text-center">
                <FileText className="h-16 w-16 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Vista previa del documento</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              {previewFile?.size} · Subido por {previewFile?.uploadedBy}
            </div>
            <Button size="sm">
              <Download className="h-4 w-4 mr-2" />
              Descargar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
