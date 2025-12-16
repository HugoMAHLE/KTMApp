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
// GET /metrics - Get metrics for user's organization
router.get('/', auth_1.authenticate, [
    (0, express_validator_1.query)('projectId').optional().isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { projectId } = req.query;
    try {
        let projectIds = [];
        if (req.user.role === User_1.UserRole.ADMIN) {
            const projects = await database_1.AppDataSource.getRepository('Project').find({ select: ['id'] });
            projectIds = projects.map(p => p.id);
        }
        else {
            const projects = await database_1.AppDataSource.getRepository('Project').find({
                where: { organizationId: req.user.organizationId },
                select: ['id'],
            });
            projectIds = projects.map(p => p.id);
        }
        if (projectId)
            projectIds = [parseInt(projectId)];
        const taskRepository = database_1.AppDataSource.getRepository(Task_1.Task);
        const totalTasks = await taskRepository.count({ where: projectIds.length ? { projectId: (0, typeorm_1.In)(projectIds) } : {} });
        const tasksByStatus = await Promise.all(Object.values(Task_1.TaskStatus).map(async (status) => ({
            status,
            count: await taskRepository.count({ where: projectIds.length ? { status, projectId: (0, typeorm_1.In)(projectIds) } : { status } }),
        })));
        const metrics = {
            totalTasks,
            tasksByStatus,
        };
        res.json(metrics);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
