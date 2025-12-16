import { Router, Request, Response } from 'express';
import { query, validationResult } from 'express-validator';
import { AppDataSource } from '../database';
import { Task } from '../entities/Task';
import { authenticate } from '../middleware/auth';
import { UserRole } from '../entities/User';

const router = Router();
const taskRepository = AppDataSource.getRepository(Task);

// GET /key-task-matrix - List tasks for key task matrix view
router.get('/', authenticate, [
  query('projectId').optional().isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { projectId } = req.query;

  try {
    let where: any = {
      impact: { $ne: null },
      effort: { $ne: null },
    };
    if (req.user!.role !== UserRole.ADMIN) {
      // Get projects in user's organization
      const projectIds = await AppDataSource.getRepository('Project').find({
        where: { organizationId: req.user!.organizationId },
        select: ['id'],
      });
      where.projectId = projectIds.map(p => p.id);
    }
    if (projectId) where.projectId = parseInt(projectId as string);

    const tasks = await taskRepository.find({
      where,
      relations: ['assignee', 'project', 'sprint'],
      order: {
        impact: 'DESC',
        effort: 'ASC',
      },
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;