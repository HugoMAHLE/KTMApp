"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const typeorm_1 = require("typeorm");
const database_1 = require("../database");
const Task_1 = require("../entities/Task");
const auth_1 = require("../middleware/auth");
const User_1 = require("../entities/User");
const router = (0, express_1.Router)();
const taskRepository = database_1.AppDataSource.getRepository(Task_1.Task);
// GET /tasks - List tasks in user's projects
router.get('/', auth_1.authenticate, [
    (0, express_validator_1.query)('projectId').optional().isInt(),
    (0, express_validator_1.query)('status').optional().isIn(Object.values(Task_1.TaskStatus)),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { projectId, status } = req.query;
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
        if (status)
            where.status = status;
        const tasks = await taskRepository.find({
            where,
            relations: ['assignee', 'project', 'sprint'],
        });
        res.json(tasks);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// POST /tasks - Create task
router.post('/', auth_1.authenticate, [
    (0, express_validator_1.body)('title').notEmpty().trim(),
    (0, express_validator_1.body)('description').optional().trim(),
    (0, express_validator_1.body)('status').optional().isIn(Object.values(Task_1.TaskStatus)),
    (0, express_validator_1.body)('priority').optional().isIn(Object.values(Task_1.TaskPriority)),
    (0, express_validator_1.body)('assigneeId').optional().isInt(),
    (0, express_validator_1.body)('projectId').isInt(),
    (0, express_validator_1.body)('sprintId').optional().isInt(),
    (0, express_validator_1.body)('impact').optional().isInt({ min: 1, max: 10 }),
    (0, express_validator_1.body)('effort').optional().isInt({ min: 1, max: 10 }),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { title, description, status, priority, assigneeId, projectId, sprintId, impact, effort } = req.body;
    try {
        // Check if project belongs to user's organization
        const project = await database_1.AppDataSource.getRepository('Project').findOne({
            where: { id: projectId },
        });
        if (!project || (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== project.organizationId)) {
            return res.status(403).json({ message: 'Access denied' });
        }
        const task = taskRepository.create({
            title,
            description,
            status: status || Task_1.TaskStatus.TODO,
            priority: priority || Task_1.TaskPriority.MEDIUM,
            assigneeId,
            projectId,
            sprintId,
            impact,
            effort,
        });
        await taskRepository.save(task);
        res.status(201).json(task);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// GET /tasks/:id - Get task by ID
router.get('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== task.project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        res.json(task);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// PUT /tasks/:id - Update task
router.put('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
    (0, express_validator_1.body)('title').optional().notEmpty().trim(),
    (0, express_validator_1.body)('description').optional().trim(),
    (0, express_validator_1.body)('status').optional().isIn(Object.values(Task_1.TaskStatus)),
    (0, express_validator_1.body)('priority').optional().isIn(Object.values(Task_1.TaskPriority)),
    (0, express_validator_1.body)('assigneeId').optional().isInt(),
    (0, express_validator_1.body)('sprintId').optional().isInt(),
    (0, express_validator_1.body)('impact').optional().isInt({ min: 1, max: 10 }),
    (0, express_validator_1.body)('effort').optional().isInt({ min: 1, max: 10 }),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== task.project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        Object.assign(task, updates);
        await taskRepository.save(task);
        res.json(task);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// DELETE /tasks/:id - Delete task
router.delete('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== task.project.organizationId) {
            return res.status(403).json({ message: 'Access denied' });
        }
        await taskRepository.remove(task);
        res.json({ message: 'Task deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
