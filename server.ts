import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // In-memory state for proctoring
  const MAX_STUDENTS = 500;
  const onlineStudents = new Map<string, { id: string, name: string, joinedAt: number }>();
  const activityLogs: any[] = [];

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Initial sync for admins
    socket.on('admin:init', () => {
      socket.emit('admin:data', {
        students: Array.from(onlineStudents.values()),
        logs: activityLogs.slice(-50) // Last 50 logs
      });
    });

    socket.on('student:join', (name: string) => {
      if (onlineStudents.size >= MAX_STUDENTS) {
        socket.emit('student:error', { message: 'Kapasitas sistem penuh (Maksimal 500 siswa). Silakan coba lagi nanti.' });
        return;
      }

      const studentData = { id: socket.id, name, joinedAt: Date.now() };
      onlineStudents.set(socket.id, studentData);
      
      // Notify admins
      io.emit('student:update', Array.from(onlineStudents.values()));
      
      const log = {
        id: Math.random().toString(36).substr(2, 9),
        studentName: name,
        studentId: socket.id,
        type: 'INFO',
        message: `${name} telah bergabung dalam ujian`,
        timestamp: Date.now()
      };
      activityLogs.push(log);
      io.emit('new:log', log);
    });

    socket.on('student:alert', (data: { type: string, message: string }) => {
      const student = onlineStudents.get(socket.id);
      if (!student) return;

      const log = {
        id: Math.random().toString(36).substr(2, 9),
        studentName: student.name,
        studentId: socket.id,
        type: data.type,
        message: data.message,
        timestamp: Date.now()
      };
      
      activityLogs.push(log);
      io.emit('new:log', log);
    });

    socket.on('disconnect', () => {
      const student = onlineStudents.get(socket.id);
      if (student) {
        const log = {
          id: Math.random().toString(36).substr(2, 9),
          studentName: student.name,
          studentId: socket.id,
          type: 'INFO',
          message: `${student.name} telah terputus`,
          timestamp: Date.now()
        };
        activityLogs.push(log);
        io.emit('new:log', log);
        
        onlineStudents.delete(socket.id);
        io.emit('student:update', Array.from(onlineStudents.values()));
      }
      console.log('User disconnected:', socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
