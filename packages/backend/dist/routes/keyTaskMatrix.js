"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const database_1 = require("../database");
const Task_1 = require("../entities/Task");
const auth_1 = require("../middleware/auth");
const User_1 = require("../entities/User");
const router = (0, express_1.Router)();
const taskRepository = database_1.AppDataSource.getRepository(Task_1.Task);
// GET /key-task-matrix - List tasks for key task matrix view
router.get('/', auth_1.authenticate, [
    (0, express_validator_1.query)('projectId').optional().isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { projectId } = req.query;
    try {
        let where = {
            impact: { $ne: null },
            effort: { $ne: null },
        };
        if (req.user.role !== User_1.UserRole.ADMIN) {
            // Get projects in user's organization
            const projectIds = await database_1.AppDataSource.getRepository('Project').find({
                where: { organizationId: req.user.organizationId },
                select: ['id'],
            });
            where.projectId = projectIds.map(p => p.id);
        }
        if (projectId)
            where.projectId = parseInt(projectId);
        const tasks = await taskRepository.find({
            where,
            relations: ['assignee', 'project', 'sprint'],
            order: {
                impact: 'DESC',
                effort: 'ASC',
            },
        });
        res.json(tasks);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
