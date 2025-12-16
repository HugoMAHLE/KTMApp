"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const database_1 = require("../database");
const Organization_1 = require("../entities/Organization");
const auth_1 = require("../middleware/auth");
const User_1 = require("../entities/User");
const router = (0, express_1.Router)();
const organizationRepository = database_1.AppDataSource.getRepository(Organization_1.Organization);
// GET /organizations - List all organizations (admin only)
router.get('/', auth_1.authenticate, (0, auth_1.authorize)(User_1.UserRole.ADMIN), async (req, res) => {
    try {
        const organizations = await organizationRepository.find({ relations: ['users', 'projects'] });
        res.json(organizations);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// POST /organizations - Create organization (admin only)
router.post('/', auth_1.authenticate, (0, auth_1.authorize)(User_1.UserRole.ADMIN), [
    (0, express_validator_1.body)('name').notEmpty().trim().isLength({ min: 1 }),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { name } = req.body;
    try {
        const organization = organizationRepository.create({ name });
        await organizationRepository.save(organization);
        res.status(201).json(organization);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// GET /organizations/:id - Get organization by ID
router.get('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== organization.id) {
            return res.status(403).json({ message: 'Access denied' });
        }
        res.json(organization);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// PUT /organizations/:id - Update organization
router.put('/:id', auth_1.authenticate, [
    (0, express_validator_1.param)('id').isInt(),
    (0, express_validator_1.body)('name').optional().notEmpty().trim().isLength({ min: 1 }),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
        if (req.user.role !== User_1.UserRole.ADMIN && req.user.organizationId !== organization.id) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (name)
            organization.name = name;
        await organizationRepository.save(organization);
        res.json(organization);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// DELETE /organizations/:id - Delete organization (admin only)
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorize)(User_1.UserRole.ADMIN), [
    (0, express_validator_1.param)('id').isInt(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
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
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
