import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/',
})
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('WebsocketGateway');
  private connectedClients = new Map<string, { userId?: string; rooms: Set<string> }>();

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, { rooms: new Set() });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { room: string },
  ) {
    client.join(data.room);
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo) {
      clientInfo.rooms.add(data.room);
    }
    this.logger.log(`Client ${client.id} joined room: ${data.room}`);
    return { event: 'room-joined', data: { room: data.room } };
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { room: string },
  ) {
    client.leave(data.room);
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo) {
      clientInfo.rooms.delete(data.room);
    }
    this.logger.log(`Client ${client.id} left room: ${data.room}`);
    return { event: 'room-left', data: { room: data.room } };
  }

  @SubscribeMessage('message')
  handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { room: string; event: string; payload: unknown },
  ) {
    this.server.to(data.room).emit(data.event, data.payload);
    return { event: 'message-sent', data: { room: data.room } };
  }

  @SubscribeMessage('identify')
  handleIdentify(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo) {
      clientInfo.userId = data.userId;
    }
    this.logger.log(`Client ${client.id} identified as user: ${data.userId}`);
    return { event: 'identified', data: { userId: data.userId } };
  }

  broadcastToRoom(room: string, event: string, payload: unknown) {
    this.server.to(room).emit(event, payload);
  }

  broadcastToAll(event: string, payload: unknown) {
    this.server.emit(event, payload);
  }

  sendToUser(userId: string, event: string, payload: unknown) {
    for (const [clientId, info] of this.connectedClients) {
      if (info.userId === userId) {
        this.server.to(clientId).emit(event, payload);
      }
    }
  }

  getConnectedClients(): number {
    return this.connectedClients.size;
  }
}
