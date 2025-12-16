import { Router, Request, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { AppDataSource } from '../database';
import { Organization } from '../entities/Organization';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../entities/User';

const router = Router();
const organizationRepository = AppDataSource.getRepository(Organization);

// GET /organizations - List all organizations (admin only)
router.get('/', authenticate, authorize(UserRole.ADMIN), async (req: Request, res: Response) => {
  try {
    const organizations = await organizationRepository.find({ relations: ['users', 'projects'] });
    res.json(organizations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /organizations - Create organization (admin only)
router.post('/', authenticate, authorize(UserRole.ADMIN), [
  body('name').notEmpty().trim().isLength({ min: 1 }),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name } = req.body;

  try {
    const organization = organizationRepository.create({ name });
    await organizationRepository.save(organization);
    res.status(201).json(organization);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /organizations/:id - Get organization by ID
router.get('/:id', authenticate, [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const organization = await organizationRepository.findOne({
      where: { id: parseInt(id) },
      relations: ['users', 'projects'],
    });
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    // Check if user is admin or belongs to the organization
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== organization.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(organization);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /organizations/:id - Update organization
router.put('/:id', authenticate, [
  param('id').isInt(),
  body('name').optional().notEmpty().trim().isLength({ min: 1 }),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { name } = req.body;

  try {
    const organization = await organizationRepository.findOne({ where: { id: parseInt(id) } });
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    // Check permissions
    if (req.user!.role !== UserRole.ADMIN && req.user!.organizationId !== organization.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (name) organization.name = name;
    await organizationRepository.save(organization);
    res.json(organization);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /organizations/:id - Delete organization (admin only)
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), [
  param('id').isInt(),
], async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;

  try {
    const organization = await organizationRepository.findOne({ where: { id: parseInt(id) } });
    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    await organizationRepository.remove(organization);
    res.json({ message: 'Organization deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;