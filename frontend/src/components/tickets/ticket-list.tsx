'use client';

import { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { TicketCard, Ticket } from './ticket-card';
import { Plus, Search, Filter, Download, RefreshCw, X } from 'lucide-react';

const mockTickets: Ticket[] = [
  {
    id: 'TK-001',
    subject: 'No puedo acceder a mi cuenta de Netflix',
    description: 'Cuando intento iniciar sesión me sale error de credenciales, pero estoy seguro de que la contraseña es correcta.',
    client: 'Carlos Méndez',
    clientEmail: 'carlos@email.com',
    priority: 'Alta',
    status: 'Abierto',
    category: 'Acceso',
    date: '2026-07-08 09:15',
    lastUpdate: 'Hace 2h',
    messages: 3,
    attachments: 1,
    assignee: 'Pedro Álvarez',
    tags: ['Netflix', 'Acceso'],
  },
  {
    id: 'TK-002',
    subject: 'Error en la facturación del mes de junio',
    description: 'Me cobraron el doble en la factura de junio. Necesito que revisen el cargo duplicado.',
    client: 'Laura García',
    clientEmail: 'laura@email.com',
    priority: 'Alta',
    status: 'En progreso',
    category: 'Facturación',
    date: '2026-07-08 10:30',
    lastUpdate: 'Hace 1h',
    messages: 5,
    attachments: 2,
    assignee: 'Ana Torres',
    tags: ['Facturación', 'Reembolso'],
  },
  {
    id: 'TK-003',
    subject: 'Solicitud de reembolso - Disney+',
    description: 'Solicito reembolso del mes de julio por servicio no utilizado. Viajo del 10 al 20 de julio.',
    client: 'Martín López',
    clientEmail: 'martin@email.com',
    priority: 'Media',
    status: 'Abierto',
    category: 'Reembolso',
    date: '2026-07-07 14:20',
    lastUpdate: 'Ayer',
    messages: 1,
    attachments: 0,
    assignee: 'Sin asignar',
    tags: ['Disney+', 'Reembolso'],
  },
  {
    id: 'TK-004',
    subject: 'Consulta sobre plan enterprise',
    description: 'Quisiera conocer las características del plan enterprise para mi empresa de 50 empleados.',
    client: 'Sofía Martínez',
    clientEmail: 'sofia@email.com',
    priority: 'Baja',
    status: 'Resuelto',
    category: 'Planes',
    date: '2026-07-06 11:45',
    lastUpdate: 'Hace 3 días',
    messages: 4,
    attachments: 1,
    assignee: 'Valentina Díaz',
    rating: 5,
    tags: ['Enterprise', 'Consulta'],
  },
  {
    id: 'TK-005',
    subject: 'Problema con streaming - buffering constante',
    description: 'El streaming se corta cada 2 minutos con buffering. Mi conexión es de 100MB y funciona bien para otros servicios.',
    client: 'Diego Herrera',
    clientEmail: 'diego@email.com',
    priority: 'Alta',
    status: 'En progreso',
    category: 'Streaming',
    date: '2026-07-06 08:00',
    lastUpdate: 'Hace 4h',
    messages: 2,
    attachments: 1,
    assignee: 'Pedro Álvarez',
    tags: ['Streaming', 'Técnico'],
  },
  {
    id: 'TK-006',
    subject: 'Cambio de plan de Básico a Premium',
    description: 'Quiero cambiar mi plan actual al Premium. ¿Cuánto sería la diferencia y cómo se ajusta la facturación?',
    client: 'Ana Rodríguez',
    clientEmail: 'ana@email.com',
    priority: 'Baja',
    status: 'Abierto',
    category: 'Planes',
    date: '2026-07-05 16:30',
    lastUpdate: 'Hace 2 días',
    messages: 1,
    attachments: 0,
    assignee: 'Sin asignar',
    tags: ['Cambio de plan'],
  },
  {
    id: 'TK-007',
    subject: 'Spotify no sincroniza dispositivos',
    description: 'Cuando cambio de celular a laptop la música no continúa. El cross-device está activado pero no funciona.',
    client: 'Pedro Álvarez',
    clientEmail: 'pedro@email.com',
    priority: 'Media',
    status: 'En progreso',
    category: 'Sincronización',
    date: '2026-07-05 13:10',
    lastUpdate: 'Hace 1 día',
    messages: 3,
    attachments: 0,
    assignee: 'Ana Torres',
    tags: ['Spotify', 'Sincronización'],
  },
  {
    id: 'TK-008',
    subject: 'Solicitud de facturación corporativa',
    description: 'Necesito una factura a nombre de mi empresa con los datos fiscales que les enviaré.',
    client: 'Laura García',
    clientEmail: 'laura@email.com',
    priority: 'Media',
    status: 'Resuelto',
    category: 'Facturación',
    date: '2026-07-04 09:00',
    lastUpdate: 'Hace 4 días',
    messages: 6,
    attachments: 3,
    assignee: 'Valentina Díaz',
    rating: 4,
    tags: ['Facturación', 'Corporativo'],
  },
  {
    id: 'TK-009',
    subject: 'Error al procesar pago con tarjeta',
    description: 'Mi tarjeta de crédito fue rechazada pero el dinero no se devolvió. Necesito que revisen la transacción.',
    client: 'Martín López',
    clientEmail: 'martin@email.com',
    priority: 'Alta',
    status: 'Abierto',
    category: 'Pagos',
    date: '2026-07-04 17:45',
    lastUpdate: 'Hace 4 días',
    messages: 2,
    attachments: 1,
    assignee: 'Pedro Álvarez',
    tags: ['Pago', 'Tarjeta'],
  },
  {
    id: 'TK-010',
    subject: 'Duda sobre academia - curso no visible',
    description: 'Compré el curso de React pero no aparece en mi panel de academia. Ya pasaron 2 horas desde la compra.',
    client: 'Sofía Martínez',
    clientEmail: 'sofia@email.com',
    priority: 'Baja',
    status: 'Resuelto',
    category: 'Academia',
    date: '2026-07-03 20:15',
    lastUpdate: 'Hace 5 días',
    messages: 3,
    attachments: 0,
    assignee: 'Ana Torres',
    rating: 5,
    tags: ['Academia', 'Curso'],
  },
  {
    id: 'TK-011',
    subject: 'Solicitud de baja del servicio',
    description: 'Quiero darme de baja definitivamente del servicio. No estoy conforme con la atención recibida.',
    client: 'Roberto Sánchez',
    clientEmail: 'roberto@email.com',
    priority: 'Alta',
    status: 'Abierto',
    category: 'Baja',
    date: '2026-07-09 08:30',
    lastUpdate: 'Hace 30min',
    messages: 1,
    attachments: 0,
    assignee: 'Sin asignar',
    tags: ['Baja', 'Retención'],
  },
  {
    id: 'TK-012',
    subject: 'Problema con la app móvil en iOS',
    description: 'La app se cierra sola cada vez que abro el catálogo de películas. Tengo iPhone 14 con iOS 18.',
    client: 'Valentina Díaz',
    clientEmail: 'valentina@email.com',
    priority: 'Media',
    status: 'En progreso',
    category: 'Técnico',
    date: '2026-07-08 19:00',
    lastUpdate: 'Hace 12h',
    messages: 4,
    attachments: 2,
    assignee: 'Pedro Álvarez',
    tags: ['App', 'iOS', 'Bug'],
  },
];

const categories = ['Todos', 'Acceso', 'Facturación', 'Reembolso', 'Planes', 'Streaming', 'Pagos', 'Academia', 'Técnico', 'Sincronización', 'Baja'];

interface TicketListProps {
  onTicketSelect?: (ticket: Ticket) => void;
  selectedTicketId?: string;
}

export function TicketList({ onTicketSelect, selectedTicketId }: TicketListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('Todas');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [filterCategory, setFilterCategory] = useState<string>('Todos');
  const [showFilters, setShowFilters] = useState(false);

  const filteredTickets = useMemo(() => {
    return mockTickets.filter((ticket) => {
      const matchesSearch =
        ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = filterPriority === 'Todas' || ticket.priority === filterPriority;
      const matchesStatus = filterStatus === 'Todos' || ticket.status === filterStatus;
      const matchesCategory = filterCategory === 'Todos' || ticket.category === filterCategory;
      return matchesSearch && matchesPriority && matchesStatus && matchesCategory;
    });
  }, [searchQuery, filterPriority, filterStatus, filterCategory]);

  const activeFilters: { label: string; clear: () => void }[] = [
    filterPriority !== 'Todas' && { label: `Prioridad: ${filterPriority}`, clear: () => setFilterPriority('Todas') },
    filterStatus !== 'Todos' && { label: `Estado: ${filterStatus}`, clear: () => setFilterStatus('Todos') },
    filterCategory !== 'Todos' && { label: `Categoría: ${filterCategory}`, clear: () => setFilterCategory('Todos') },
  ].filter((f): f is { label: string; clear: () => void } => Boolean(f));

  const clearAllFilters = () => {
    setFilterPriority('Todas');
    setFilterStatus('Todos');
    setFilterCategory('Todos');
    setSearchQuery('');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-bold">Tickets de Soporte</h2>
          <p className="text-sm text-muted-foreground">
            {filteredTickets.length} ticket{filteredTickets.length !== 1 ? 's' : ''} encontrado{filteredTickets.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Ticket
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <Card className="mb-4">
        <CardContent className="p-3">
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por ID, asunto, cliente o descripción..."
                  className="pl-9 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="h-9 w-9">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>

            {showFilters && (
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <select
                  className="h-9 rounded-lg border bg-background px-3 text-sm"
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <option>Todas las prioridades</option>
                  <option>Alta</option>
                  <option>Media</option>
                  <option>Baja</option>
                </select>
                <select
                  className="h-9 rounded-lg border bg-background px-3 text-sm"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option>Todos los estados</option>
                  <option>Abierto</option>
                  <option>En progreso</option>
                  <option>Resuelto</option>
                  <option>Cerrado</option>
                </select>
                <select
                  className="h-9 rounded-lg border bg-background px-3 text-sm"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat === 'Todos' ? 'Todas las categorías' : cat}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {activeFilters.length > 0 && (
            <div className="flex items-center gap-2 mt-2 pt-2 border-t flex-wrap">
              <span className="text-xs text-muted-foreground">Filtros activos:</span>
              {activeFilters.map((filter, i) => (
                <Badge key={i} variant="secondary" className="text-xs gap-1">
                  {filter?.label}
                  <button onClick={filter?.clear} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              <Button variant="ghost" size="sm" className="text-xs h-6" onClick={clearAllFilters}>
                Limpiar todo
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ticket List */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredTickets.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center">
              <Search className="h-12 w-12 text-muted-foreground/30 mb-3" />
              <h3 className="font-medium text-lg mb-1">No se encontraron tickets</h3>
              <p className="text-sm text-muted-foreground">
                Intenta ajustar los filtros o busca con otros términos
              </p>
              <Button variant="outline" size="sm" className="mt-4" onClick={clearAllFilters}>
                Limpiar filtros
              </Button>
            </div>
          </Card>
        ) : (
          filteredTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              isSelected={ticket.id === selectedTicketId}
              onClick={() => onTicketSelect?.(ticket)}
            />
          ))
        )}
      </div>
    </div>
  );
}
