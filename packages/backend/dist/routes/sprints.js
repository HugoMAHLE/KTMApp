"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const typeorm_1 = require("typeorm");
const database_1 = require("../database");
const Sprint_1 = require("../entities/Sprint");
const auth_1 = require("../middleware/auth");
const User_1 = require("../entities/User");
const router = (0, express_1.Router)();
const sprintRepository = database_1.AppDataSource.getRepository(Sprint_1.Sprint);
// GET /sprints - List sprints in user's projects
router.get('/', auth_1.authenticate, [
    (0, express_validator_1.query)('projectId').optional().isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { projectId } = req.query;
    try {
        let where = {};
        if (req.user.role !== User_1.UserRole.ADMIN) {
            // Get projects in user's organization
            const projectIds = await database_1.AppDataSource.getRepository('Project').find({
                where: { organizationId: req.user.organizationId },
                select: ['id'],
            });
            where.projectId = (0, typeorm_1.In)(projectIds.map(p => p.id));
        }
        if (projectId)
            where.projectId = parseInt(projectId);
        const sprints = await sprintRepository.find({
            where,
            relations: ['project', 'tasks'],
            order: { startDate: 'ASC' },
        });
        res.json(sprints);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// POST /sprints - Create sprint
router.post('/', auth_1.authenticate, [
    (0, express_validator_1.body)('name').notEmpty().trim(),
    (0, express_validator_1.body)('startDate').isISO8601(),
    (0, express_validator_1.body)('endDate').isISO8601(),
    (0, express_validator_1.body)('projectId').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { name, startDate, endDate, projectId } = req.body;
    try {
        // Check if project belongs to user's organization
        const project = await database_1.AppDataSource.getRepository('Project').findOne({
            where: { id: projectId },
        });
        if (!project || (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== project.organizationId)) {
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
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// GET /sprints/:id - Get sprint by ID
router.get('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== sprint.project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        res.json(sprint);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// PUT /sprints/:id - Update sprint
router.put('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
    (0, express_validator_1.body)('name').optional().notEmpty().trim(),
    (0, express_validator_1.body)('startDate').optional().isISO8601(),
    (0, express_validator_1.body)('endDate').optional().isISO8601(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== sprint.project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (updates.name)
            sprint.name = updates.name;
        if (updates.startDate)
            sprint.startDate = new Date(updates.startDate);
        if (updates.endDate)
            sprint.endDate = new Date(updates.endDate);
        await sprintRepository.save(sprint);
        res.json(sprint);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// DELETE /sprints/:id - Delete sprint
router.delete('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== sprint.project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        await sprintRepository.remove(sprint);
        res.json({ message: 'Sprint deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
