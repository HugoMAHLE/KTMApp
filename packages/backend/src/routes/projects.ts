import { Router, Request, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { AppDataSource } from '../database';
import { Project } from '../entities/Project';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../entities/User';

const router = Router();
const projectRepository = AppDataSource.getRepository(Project);

// GET /projects - List projects in user's organization
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const where = req.user!.role === UserRole.ADMIN ? {} : { organizationId: req.user!.organizationId };
    const projects = await projectRepository.find({
      where,
      relations: ['organization', 'tasks', 'sprints'],
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /projects - Create project
router.post('/', authenticate, [
  body('name').notEmpty().trim().isLength({ min: 1 }),
  body('description').optional().trim(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, description } = req.body;

  try {
    if (!req.user!.organizationId) {
      return res.status(400).json({ message: 'User must belong to an organization' });
    }
    const project = projectRepository.create({
      name,
      description,
      organizationId: req.user!.organizationId,
    });
    await projectRepository.save(project);
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /projects/:id - Get project by ID
router.get('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const project = await projectRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['organization', 'tasks', 'sprints'],
    });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    // Check if user has access
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /projects/:id - Update project
router.put('/:id', authenticate, [
  param('id').isInt(),
  body('name').optional().notEmpty().trim().isLength({ min: 1 }),
  body('description').optional().trim(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const project = await projectRepository.findOne({ where: { id: parseInt(id) } });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    // Check permissions
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    await projectRepository.save(project);
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /projects/:id - Delete project
router.delete('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const project = await projectRepository.findOne({ where: { id: parseInt(id) } });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    // Check permissions
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== project.organizationId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await projectRepository.remove(project);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;