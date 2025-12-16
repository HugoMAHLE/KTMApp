import { Router, Request, Response } from 'express';
import { query, validationResult } from 'express-validator';
import { In } from 'typeorm';
import { AppDataSource } from '../database';
import { Task, TaskStatus } from '../entities/Task';
import { authenticate } from '../middleware/auth';
import { UserRole } from '../entities/User';

const router = Router();

// GET /metrics - Get metrics for user's organization
router.get('/', authenticate, [
  query('projectId').optional().isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { projectId } = req.query;

  try {
    let projectIds: number[] = [];
    if (req.user!.role === UserRole.ADMIN) {
      const projects = await AppDataSource.getRepository('Project').find({ select: ['id'] });
      projectIds = projects.map(p => p.id);
    } else {
      const projects = await AppDataSource.getRepository('Project').find({
        where: { organizationId: req.user!.organizationId },
        select: ['id'],
      });
      projectIds = projects.map(p => p.id);
    }
    if (projectId) projectIds = [parseInt(projectId as string)];

    const taskRepository = AppDataSource.getRepository(Task);
    const totalTasks = await taskRepository.count({ where: projectIds.length ? { projectId: In(projectIds) } : {} });
    const tasksByStatus = await Promise.all(
      Object.values(TaskStatus).map(async (status) => ({
        status,
        count: await taskRepository.count({ where: projectIds.length ? { status, projectId: In(projectIds) } : { status } }),
      }))
    );

    const metrics = {
      totalTasks,
      tasksByStatus,
    };

    res.json(metrics);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;