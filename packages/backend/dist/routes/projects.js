"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const database_1 = require("../database");
const Project_1 = require("../entities/Project");
const auth_1 = require("../middleware/auth");
const User_1 = require("../entities/User");
const router = (0, express_1.Router)();
const projectRepository = database_1.AppDataSource.getRepository(Project_1.Project);
// GET /projects - List projects in user's organization
router.get('/', auth_1.authenticate, async (req, res) => {
    try {
        const where = req.user.role === User_1.UserRole.ADMIN ? {} : { organizationId: req.user.organizationId };
        const projects = await projectRepository.find({
            where,
            relations: ['organization', 'tasks', 'sprints'],
        });
        res.json(projects);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// POST /projects - Create project
router.post('/', auth_1.authenticate, [
    (0, express_validator_1.body)('name').notEmpty().trim().isLength({ min: 1 }),
    (0, express_validator_1.body)('description').optional().trim(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { name, description } = req.body;
    try {
        if (!req.user.organizationId) {
            return res.status(400).json({ message: 'User must belong to an organization' });
        }
        const project = projectRepository.create({
            name,
            description,
            organizationId: req.user.organizationId,
        });
        await projectRepository.save(project);
        res.status(201).json(project);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// GET /projects/:id - Get project by ID
router.get('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        res.json(project);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// PUT /projects/:id - Update project
router.put('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
    (0, express_validator_1.body)('name').optional().notEmpty().trim().isLength({ min: 1 }),
    (0, express_validator_1.body)('description').optional().trim(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (name !== undefined)
            project.name = name;
        if (description !== undefined)
            project.description = description;
        await projectRepository.save(project);
        res.json(project);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// DELETE /projects/:id - Delete project
router.delete('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        await projectRepository.remove(project);
        res.json({ message: 'Project deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
