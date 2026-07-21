'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare, Clock, Paperclip, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  client: string;
  clientEmail: string;
  clientAvatar?: string;
  priority: 'Alta' | 'Media' | 'Baja';
  status: 'Abierto' | 'En progreso' | 'Resuelto' | 'Cerrado';
  category: string;
  date: string;
  lastUpdate: string;
  messages: number;
  attachments: number;
  assignee: string;
  assigneeAvatar?: string;
  rating?: number;
  tags?: string[];
}

interface TicketCardProps {
  ticket: Ticket;
  onClick?: () => void;
  isSelected?: boolean;
}

const priorityConfig: Record<string, { variant: 'error' | 'warning' | 'info'; label: string }> = {
  Alta: { variant: 'error', label: 'Alta' },
  Media: { variant: 'warning', label: 'Media' },
  Baja: { variant: 'info', label: 'Baja' },
};

const statusConfig: Record<string, { variant: 'error' | 'warning' | 'success' | 'secondary'; label: string; dot: string }> = {
  'Abierto': { variant: 'warning', label: 'Abierto', dot: 'bg-amber-500' },
  'En progreso': { variant: 'secondary', label: 'En progreso', dot: 'bg-blue-500' },
  'Resuelto': { variant: 'success', label: 'Resuelto', dot: 'bg-emerald-500' },
  'Cerrado': { variant: 'secondary', label: 'Cerrado', dot: 'bg-gray-400' },
};

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function TicketCard({ ticket, onClick, isSelected }: TicketCardProps) {
  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[ticket.status];

  return (
    <Card
      className={cn(
        'p-4 cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/20 group',
        isSelected && 'border-primary/40 bg-primary/5 shadow-md',
        ticket.status === 'Resuelto' && 'opacity-75 hover:opacity-100'
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarFallback className="bg-gradient-to-br from-primary/20 to-secondary/20 text-primary text-xs font-bold">
            {getInitials(ticket.client)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-muted-foreground">{ticket.id}</span>
                <Badge variant={status.variant} dot className="text-[10px]">
                  {status.label}
                </Badge>
              </div>
              <h4 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                {ticket.subject}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 truncate">{ticket.description}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1 group-hover:text-primary transition-colors" />
          </div>

          <div className="flex items-center gap-3 mt-3 flex-wrap">
            <Badge variant={priority.variant} className="text-[10px]">
              {priority.label}
            </Badge>
            <span className="text-xs text-muted-foreground">{ticket.client}</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {ticket.messages}
            </span>
            {ticket.attachments > 0 && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Paperclip className="h-3 w-3" />
                {ticket.attachments}
              </span>
            )}
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {ticket.lastUpdate}
            </span>
            {ticket.assignee && (
              <span className="text-xs text-muted-foreground ml-auto hidden sm:inline">
                → {ticket.assignee}
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
