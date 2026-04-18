import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      const { pathname } = parsedUrl;

      // Allow Socket.io to handle its own requests
      if (pathname === '/ws') {
        return;
      }

      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(server, {
    path: '/ws',
    addTrailingSlash: false,
    pingTimeout: 60000,
    pingInterval: 25000,
    cors: {
      origin: "*",
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected to Socket.io:', socket.id);

    // Trade Feed events
    socket.on('internal_trade_update', (data) => {
      // API routes emit this to the socket server, which broadcasts to clients
      socket.broadcast.emit('trade_update', data);
    });

    // Pulse Feed events
    socket.on('internal_pulse_update', (data) => {
      socket.broadcast.emit('pulse_update', data);
    });

    // Role Promotion events
    socket.on('internal_role_update', (data) => {
      // data contains { userId, newRole }
      socket.broadcast.emit('role_update', data);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  server
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
