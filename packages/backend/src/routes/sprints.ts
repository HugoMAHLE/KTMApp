import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { In } from 'typeorm';
import { AppDataSource } from '../database';
import { Sprint } from '../entities/Sprint';
import { authenticate } from '../middleware/auth';
import { UserRole } from '../entities/User';

const router = Router();
const sprintRepository = AppDataSource.getRepository(Sprint);

// GET /sprints - List sprints in user's projects
router.get('/', authenticate, [
  query('projectId').optional().isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { projectId } = req.query;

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

    const sprints = await sprintRepository.find({
      where,
      relations: ['project', 'tasks'],
      order: { startDate: 'ASC' },
    });
    res.json(sprints);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /sprints - Create sprint
router.post('/', authenticate, [
  body('name').notEmpty().trim(),
  body('startDate').isISO8601(),
  body('endDate').isISO8601(),
  body('projectId').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, startDate, endDate, projectId } = req.body;

  try {
    // Check if project belongs to user's organization
    const project = await AppDataSource.getRepository('Project').findOne({
      where: { id: projectId },
    });
    if (!project || (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== project.organizationId)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const sprint = sprintRepository.create({
      name,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      projectId,
    });
    await sprintRepository.save(sprint);
    res.status(201).json(sprint);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /sprints/:id - Get sprint by ID
router.get('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const sprint = await sprintRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['project', 'tasks'],
    });
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }
    // Check access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== sprint.project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /sprints/:id - Update sprint
router.put('/:id', authenticate, [
  param('id').isInt(),
  body('name').optional().notEmpty().trim(),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const updates = req.body;

  try {
    const sprint = await sprintRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['project'],
    });
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }
    // Check access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== sprint.project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (updates.name) sprint.name = updates.name;
    if (updates.startDate) sprint.startDate = new Date(updates.startDate);
    if (updates.endDate) sprint.endDate = new Date(updates.endDate);

    await sprintRepository.save(sprint);
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /sprints/:id - Delete sprint
router.delete('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const sprint = await sprintRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['project'],
    });
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }
    // Check access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== sprint.project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await sprintRepository.remove(sprint);
    res.json({ message: 'Sprint deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;