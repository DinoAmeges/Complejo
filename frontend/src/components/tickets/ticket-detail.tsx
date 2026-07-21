'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TicketChat } from './ticket-chat';
import { TicketAttachments } from './ticket-attachments';
import { TicketRating } from './ticket-rating';
import { Ticket } from './ticket-card';
import {
  ArrowLeft,
  Clock,
  User,
  Tag,
  Calendar,
  MessageSquare,
  Paperclip,
  Star,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Ban,
} from 'lucide-react';

interface TicketDetailProps {
  ticket: Ticket;
  onBack?: () => void;
}

const priorityConfig: Record<string, { variant: 'error' | 'warning' | 'info'; icon: React.ReactNode }> = {
  Alta: { variant: 'error', icon: <AlertCircle className="h-3.5 w-3.5" /> },
  Media: { variant: 'warning', icon: <AlertCircle className="h-3.5 w-3.5" /> },
  Baja: { variant: 'info', icon: <AlertCircle className="h-3.5 w-3.5" /> },
};

const statusConfig: Record<string, { variant: 'error' | 'warning' | 'success' | 'secondary'; icon: React.ReactNode }> = {
  'Abierto': { variant: 'warning', icon: <AlertCircle className="h-3.5 w-3.5" /> },
  'En progreso': { variant: 'secondary', icon: <RotateCcw className="h-3.5 w-3.5" /> },
  'Resuelto': { variant: 'success', icon: <CheckCircle className="h-3.5 w-3.5" /> },
  'Cerrado': { variant: 'secondary', icon: <Ban className="h-3.5 w-3.5" /> },
};

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function TicketDetail({ ticket, onBack }: TicketDetailProps) {
  const [currentStatus, setCurrentStatus] = useState(ticket.status);
  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[currentStatus];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
            <Badge variant={status.variant} dot>{currentStatus}</Badge>
            <Badge variant={priority.variant}>{ticket.priority}</Badge>
          </div>
          <h2 className="text-lg font-bold truncate mt-1">{ticket.subject}</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <MoreHorizontal className="h-4 w-4 mr-1" />
            Más
          </Button>
          {currentStatus === 'Abierto' && (
            <Button size="sm" onClick={() => setCurrentStatus('En progreso')}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Iniciar
            </Button>
          )}
          {currentStatus === 'En progreso' && (
            <Button size="sm" variant="success" onClick={() => setCurrentStatus('Resuelto')}>
              <CheckCircle className="h-4 w-4 mr-1" />
              Resolver
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
        {/* Main Area - Tabs */}
        <div className="lg:col-span-2 flex flex-col min-h-0">
          <Tabs defaultValue="chat" className="flex flex-col flex-1 min-h-0">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="chat">
                <MessageSquare className="h-4 w-4 mr-2" />
                Conversación
              </TabsTrigger>
              <TabsTrigger value="attachments">
                <Paperclip className="h-4 w-4 mr-2" />
                Adjuntos ({ticket.attachments})
              </TabsTrigger>
              <TabsTrigger value="rating">
                <Star className="h-4 w-4 mr-2" />
                Calificación
              </TabsTrigger>
            </TabsList>
            <TabsContent value="chat" className="flex-1 mt-0">
              <Card className="h-full">
                <TicketChat
                  ticketId={ticket.id}
                  clientName={ticket.client}
                  agentName={ticket.assignee}
                />
              </Card>
            </TabsContent>
            <TabsContent value="attachments" className="mt-0">
              <TicketAttachments ticketId={ticket.id} />
            </TabsContent>
            <TabsContent value="rating" className="mt-0">
              <TicketRating ticketId={ticket.id} currentRating={ticket.rating} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Detalles del Ticket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Estado</span>
                <Badge variant={status.variant} dot>{currentStatus}</Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Prioridad</span>
                <Badge variant={priority.variant}>{ticket.priority}</Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Categoría</span>
                <span className="text-sm font-medium">{ticket.category}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Creado</span>
                <span className="text-sm">{ticket.date}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Última actualización</span>
                <span className="text-sm">{ticket.lastUpdate}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Mensajes</span>
                <span className="text-sm font-medium">{ticket.messages}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Adjuntos</span>
                <span className="text-sm font-medium">{ticket.attachments}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Cliente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-gradient-to-br from-primary/20 to-secondary/20 text-primary text-xs font-bold">
                    {getInitials(ticket.client)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{ticket.client}</p>
                  <p className="text-xs text-muted-foreground">{ticket.clientEmail}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Asignado a</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                    {getInitials(ticket.assignee)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{ticket.assignee}</p>
                  <p className="text-xs text-muted-foreground">Agente de soporte</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {ticket.tags && ticket.tags.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Etiquetas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {ticket.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Acciones rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <User className="h-4 w-4 mr-2" />
                Reasignar
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Tag className="h-4 w-4 mr-2" />
                Cambiar prioridad
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Calendar className="h-4 w-4 mr-2" />
                Programar seguimiento
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start text-destructive hover:text-destructive">
                <Ban className="h-4 w-4 mr-2" />
                Cerrar ticket
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
