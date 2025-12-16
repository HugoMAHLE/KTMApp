import 'reflect-metadata';
import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('DB_USERNAME:', process.env.DB_USERNAME);

// Import after dotenv.config() to ensure env vars are loaded
import { getAppDataSource } from './database';

const AppDataSource = getAppDataSource();

// Import routes after AppDataSource is created
import authRouter from './routes/auth';
import organizationsRouter from './routes/organizations';
import projectsRouter from './routes/projects';
import tasksRouter from './routes/tasks';
import keyTaskMatrixRouter from './routes/keyTaskMatrix';
import sprintsRouter from './routes/sprints';
import metricsRouter from './routes/metrics';

const app = express();
const server = createServer(app);
const io = new Server(server);

// Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'KTM Web API',
      version: '1.0.0',
      description: 'API for KTM Web application',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 3000;

// Initialize database
AppDataSource.initialize().then(() => {
  console.log('Database connected');

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  }));

  // Routes
  app.use('/auth', authRouter);
  app.use('/organizations', organizationsRouter);
  app.use('/projects', projectsRouter);
  app.use('/tasks', tasksRouter);
  app.use('/key-task-matrix', keyTaskMatrixRouter);
  app.use('/sprints', sprintsRouter);
  app.use('/metrics', metricsRouter);

  // Basic route
  app.get('/', (req, res) => {
    res.send('KTM Backend is running!');
  });

  // Socket.IO
  io.on('connection', (socket) => {
    console.log('a user connected');
    socket.on('disconnect', () => {
      console.log('user disconnected');
    });
  });

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch((error) => console.log(error));

export { app, AppDataSource };