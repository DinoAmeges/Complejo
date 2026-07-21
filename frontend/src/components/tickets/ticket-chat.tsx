'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Paperclip, Smile, Image, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  sender: string;
  senderRole: 'client' | 'agent' | 'system';
  content: string;
  timestamp: string;
  attachments?: string[];
  isOwn?: boolean;
}

interface TicketChatProps {
  ticketId: string;
  clientName: string;
  agentName: string;
}

const mockMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'Carlos Méndez',
    senderRole: 'client',
    content: 'Hola, necesito ayuda con mi cuenta de Netflix. No puedo iniciar sesión desde esta mañana.',
    timestamp: '08:15',
    isOwn: false,
  },
  {
    id: 'msg-2',
    sender: 'Pedro Álvarez',
    senderRole: 'agent',
    content: 'Buenos días Carlos. Lamento los inconvenientes. ¿Podrías indicarme el email registrado en tu cuenta?',
    timestamp: '08:22',
    isOwn: true,
  },
  {
    id: 'msg-3',
    sender: 'Carlos Méndez',
    senderRole: 'client',
    content: 'Sí, es carlos.mendez@email.com. Ya intenté resetear la contraseña pero no me llega el email.',
    timestamp: '08:30',
    isOwn: false,
  },
  {
    id: 'msg-4',
    sender: 'Sistema',
    senderRole: 'system',
    content: 'Se ha verificado la identidad del cliente. Procediendo con la revisión de la cuenta.',
    timestamp: '08:32',
  },
  {
    id: 'msg-5',
    sender: 'Pedro Álvarez',
    senderRole: 'agent',
    content: 'Gracias Carlos. He revisado tu cuenta y veo que hay un problema con la autenticación en dos factores. Voy a restablecerla por ti.',
    timestamp: '08:35',
    isOwn: true,
  },
  {
    id: 'msg-6',
    sender: 'Pedro Álvarez',
    senderRole: 'agent',
    content: 'Ya está. He desactivado temporalmente la verificación en dos factores. Ahora debería poder iniciar sesión con tu contraseña normal.',
    timestamp: '08:38',
    isOwn: true,
  },
  {
    id: 'msg-7',
    sender: 'Carlos Méndez',
    senderRole: 'client',
    content: '¡Perfecto! Ya pude entrar. Muchas gracias por la rapidez. ¿Puedo volver a activar la verificación en dos factores después?',
    timestamp: '08:45',
    isOwn: false,
  },
];

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function TicketChat({ ticketId, clientName, agentName }: TicketChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: agentName,
      senderRole: 'agent',
      content: newMessage,
      timestamp: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
      isOwn: true,
    };

    setMessages((prev) => [...prev, msg]);
    setNewMessage('');

    // Simular respuesta del cliente
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const reply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: clientName,
        senderRole: 'client',
        content: 'Entendido, muchas por la ayuda.',
        timestamp: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
        isOwn: false,
      };
      setMessages((prev) => [...prev, reply]);
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-secondary/20 text-primary text-xs font-bold">
              {getInitials(clientName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{clientName}</p>
            <p className="text-xs text-muted-foreground">Conversación en tiempo real</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant="success" dot className="text-xs">En línea</Badge>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-3" ref={scrollRef as any}>
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex gap-2',
                msg.senderRole === 'system' && 'justify-center'
              )}
            >
              {msg.senderRole === 'system' ? (
                <div className="flex items-center gap-2">
                  <div className="h-px w-8 bg-border" />
                  <Badge variant="secondary" className="text-xs font-normal">
                    {msg.content}
                  </Badge>
                  <div className="h-px w-8 bg-border" />
                </div>
              ) : (
                <>
                  {msg.senderRole === 'client' && (
                    <Avatar className="h-7 w-7 flex-shrink-0 mt-1">
                      <AvatarFallback className="bg-muted text-xs font-bold">
                        {getInitials(msg.sender)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn('max-w-[75%]', msg.isOwn && 'ml-auto')}>
                    <div
                      className={cn(
                        'rounded-2xl px-4 py-2.5 text-sm',
                        msg.isOwn
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-muted rounded-bl-md'
                      )}
                    >
                      {msg.content}
                    </div>
                    <p className={cn(
                      'text-[10px] text-muted-foreground mt-1',
                      msg.isOwn ? 'text-right' : 'text-left'
                    )}>
                      {msg.timestamp}
                    </p>
                  </div>
                  {msg.senderRole === 'agent' && (
                    <Avatar className="h-7 w-7 flex-shrink-0 mt-1">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                        {getInitials(msg.sender)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2">
              <Avatar className="h-7 w-7 flex-shrink-0">
                <AvatarFallback className="bg-muted text-xs font-bold">
                  {getInitials(clientName)}
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="h-2 w-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 bg-muted-foreground/40 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3 border-t">
        <div className="flex items-end gap-2">
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Image className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Smile className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 relative">
            <Input
              placeholder="Escribe un mensaje..."
              className="pr-12 h-10"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
              onClick={handleSend}
              disabled={!newMessage.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
