"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const database_1 = require("../database");
const User_1 = require("../entities/User");
const roleHierarchy = {
    [User_1.UserRole.GUEST]: 0,
    [User_1.UserRole.VIEWER]: 1,
    [User_1.UserRole.DEVELOPER]: 2,
    [User_1.UserRole.MANAGER]: 3,
    [User_1.UserRole.ADMIN]: 4,
};
const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Access token required' });
    }
    const token = authHeader.substring(7);
    try {
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        const userRepository = database_1.AppDataSource.getRepository(User_1.User);
        const user = await userRepository.findOne({ where: { id: decoded.id } });
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }
        req.user = user;
        next();
    }
    catch (error) {
        return res.status(401).json({ message: 'Invalid access token' });
    }
};
exports.authenticate = authenticate;
const authorize = (requiredRole) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        if (roleHierarchy[req.user.role] < roleHierarchy[requiredRole]) {
            return res.status(403).json({ message: 'Insufficient permissions' });
        }
        next();
    };
};
exports.authorize = authorize;
