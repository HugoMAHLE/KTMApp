import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { In } from 'typeorm';
import { AppDataSource } from '../database';
import { Task, TaskStatus, TaskPriority } from '../entities/Task';
import { authenticate } from '../middleware/auth';
import { UserRole } from '../entities/User';

const router = Router();
const taskRepository = AppDataSource.getRepository(Task);

// GET /tasks - List tasks in user's projects
router.get('/', authenticate, [
  query('projectId').optional().isInt(),
  query('status').optional().isIn(Object.values(TaskStatus)),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { projectId, status } = req.query;

  try {
    let where: any = {};
    if (req.user!.role !== UserRole.ADMIN) {
      // Get projects in user's organization
      const projectIds = await AppDataSource.getRepository('Project').find({
        where: { organizationId: req.user!.organizationId },
        select: ['id'],
      });
      where.projectId = In(projectIds.map(p => p.id));
    }
    if (projectId) where.projectId = parseInt(projectId as string);
    if (status) where.status = status;

    const tasks = await taskRepository.find({
      where,
      relations: ['assignee', 'project', 'sprint'],
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /tasks - Create task
router.post('/', authenticate, [
  body('title').notEmpty().trim(),
  body('description').optional().trim(),
  body('status').optional().isIn(Object.values(TaskStatus)),
  body('priority').optional().isIn(Object.values(TaskPriority)),
  body('assigneeId').optional().isInt(),
  body('projectId').isInt(),
  body('sprintId').optional().isInt(),
  body('impact').optional().isInt({ min: 1, max: 10 }),
  body('effort').optional().isInt({ min: 1, max: 10 }),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description, status, priority, assigneeId, projectId, sprintId, impact, effort } = req.body;

  try {
    // Check if project belongs to user's organization
    const project = await AppDataSource.getRepository('Project').findOne({
      where: { id: projectId },
    });
    if (!project || (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== project.organizationId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const task = taskRepository.create({
      title,
      description,
      status: status || TaskStatus.TODO,
      priority: priority || TaskPriority.MEDIUM,
      assigneeId,
      projectId,
      sprintId,
      impact,
      effort,
    });
    await taskRepository.save(task);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /tasks/:id - Get task by ID
router.get('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const task = await taskRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['assignee', 'project', 'sprint'],
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    // Check access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== task.project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /tasks/:id - Update task
router.put('/:id', authenticate, [
  param('id').isInt(),
  body('title').optional().notEmpty().trim(),
  body('description').optional().trim(),
  body('status').optional().isIn(Object.values(TaskStatus)),
  body('priority').optional().isIn(Object.values(TaskPriority)),
  body('assigneeId').optional().isInt(),
  body('sprintId').optional().isInt(),
  body('impact').optional().isInt({ min: 1, max: 10 }),
  body('effort').optional().isInt({ min: 1, max: 10 }),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const updates = req.body;

  try {
    const task = await taskRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['project'],
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    // Check access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== task.project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    Object.assign(task, updates);
    await taskRepository.save(task);
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /tasks/:id - Delete task
router.delete('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const task = await taskRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['project'],
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    // Check access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== task.project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await taskRepository.remove(task);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;