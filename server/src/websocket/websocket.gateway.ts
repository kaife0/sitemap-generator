import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/jobs',
})
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);
  private readonly connectedClients = new Map<string, Socket>();

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(
    @MessageBody() data: { jobId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { jobId } = data;
    this.logger.log(`Client ${client.id} subscribed to job ${jobId}`);
    
    // Join the job room for real-time updates
    client.join(`job:${jobId}`);
    
    client.emit('subscribed', { jobId });
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @MessageBody() data: { jobId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { jobId } = data;
    this.logger.log(`Client ${client.id} unsubscribed from job ${jobId}`);
    
    client.leave(`job:${jobId}`);
    client.emit('unsubscribed', { jobId });
  }

  // Method to emit progress updates to specific job subscribers
  emitJobProgress(jobId: string, progress: number, status: string, data?: any) {
    this.server.to(`job:${jobId}`).emit('progress', {
      jobId,
      progress,
      status,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  // Method to emit job completion
  emitJobComplete(jobId: string, sitemapId: string, downloadUrl?: string) {
    this.server.to(`job:${jobId}`).emit('complete', {
      jobId,
      sitemapId,
      downloadUrl,
      timestamp: new Date().toISOString(),
    });
  }

  // Method to emit job error
  emitJobError(jobId: string, error: string) {
    this.server.to(`job:${jobId}`).emit('error', {
      jobId,
      error,
      timestamp: new Date().toISOString(),
    });
  }
}
