'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, ThumbsUp, ThumbsDown, CheckCircle, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TicketRatingProps {
  ticketId: string;
  currentRating?: number;
  onSubmit?: (rating: number, comment: string) => void;
}

const ratingLabels: Record<number, { label: string; color: string; emoji: string }> = {
  1: { label: 'Muy mala', color: 'text-red-500', emoji: '😞' },
  2: { label: 'Mala', color: 'text-orange-500', emoji: '😕' },
  3: { label: 'Regular', color: 'text-yellow-500', emoji: '😐' },
  4: { label: 'Buena', color: 'text-lime-500', emoji: '😊' },
  5: { label: 'Excelente', color: 'text-emerald-500', emoji: '😄' },
};

const recentRatings = [
  { id: 1, client: 'Sofía Martínez', ticket: 'TK-004', rating: 5, comment: 'Excelente atención, resolvieron mi consulta rápidamente.', date: 'Hace 3 días' },
  { id: 2, client: 'Laura García', ticket: 'TK-008', rating: 4, comment: 'Muy buena atención pero tardaron un poco en responder.', date: 'Hace 4 días' },
  { id: 3, client: 'Sofía Martínez', ticket: 'TK-010', rating: 5, comment: 'Perfecto, el problema se solucionó en minutos.', date: 'Hace 5 días' },
  { id: 4, client: 'Diego Herrera', ticket: 'TK-013', rating: 3, comment: 'La solución fue parcial, espero que mejoren.', date: 'Hace 1 semana' },
];

export function TicketRating({ ticketId, currentRating, onSubmit }: TicketRatingProps) {
  const [rating, setRating] = useState<number>(currentRating || 0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(!!currentRating);
  const [selectedFeedback, setSelectedFeedback] = useState<'positive' | 'negative' | null>(null);

  const handleSubmit = () => {
    if (rating === 0) return;
    setSubmitted(true);
    onSubmit?.(rating, comment);
  };

  const activeRating = hoverRating || rating;
  const ratingInfo = activeRating > 0 ? ratingLabels[activeRating] : null;

  if (submitted && currentRating) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="font-semibold text-lg mb-1">Ya calificaste este ticket</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Tu calificación ayuda a mejorar nuestro servicio
          </p>
          <div className="flex items-center justify-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  'h-6 w-6',
                  star <= currentRating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                )}
              />
            ))}
          </div>
          <p className={cn('text-sm font-medium', ratingLabels[currentRating]?.color)}>
            {ratingLabels[currentRating]?.emoji} {ratingLabels[currentRating]?.label}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Califica la atención recibida</CardTitle>
          <CardDescription>
            Tu opinión nos ayuda a mejorar. ¿Cómo fue tu experiencia con el soporte?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Stars */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className="transition-transform hover:scale-110"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={cn(
                      'h-10 w-10 transition-colors',
                      star <= activeRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/30 hover:text-muted-foreground/50'
                    )}
                  />
                </button>
              ))}
            </div>
            {ratingInfo && (
              <p className={cn('text-sm font-medium', ratingInfo.color)}>
                {ratingInfo.emoji} {ratingInfo.label}
              </p>
            )}
          </div>

          {/* Quick Feedback */}
          {rating > 0 && (
            <div className="flex items-center justify-center gap-4">
              <Button
                variant={selectedFeedback === 'positive' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFeedback('positive')}
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                Útil
              </Button>
              <Button
                variant={selectedFeedback === 'negative' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFeedback('negative')}
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                No útil
              </Button>
            </div>
          )}

          {/* Comment */}
          {rating > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Comentario (opcional)</label>
              <Textarea
                placeholder="Cuéntanos más sobre tu experiencia..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          )}

          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={rating === 0}
          >
            Enviar calificación
          </Button>
        </CardContent>
      </Card>

      {/* Recent Ratings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Calificaciones recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentRatings.map((item) => (
              <div key={item.id} className="p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{item.client}</span>
                    <Badge variant="secondary" className="text-[10px]">{item.ticket}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                </div>
                <div className="flex items-center gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        'h-3.5 w-3.5',
                        star <= item.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                      )}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{item.comment}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
