import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: 'http://localhost:5173' } })
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  handleConnection(socket: Socket) {
    socket.on('join', (groupId: string) => {
      socket.join(`group:${groupId}`);
    });
  }

  emitDeviceUpdate(groupId: string, payload: unknown) {
    this.server.to(`group:${groupId}`).emit('device:update', payload);
  }
}
