import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { AppDataSource } from '../database';
import { User, UserRole } from '../entities/User';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

const roleHierarchy: Record<UserRole, number> = {
  [UserRole.GUEST]: 0,
  [UserRole.VIEWER]: 1,
  [UserRole.DEVELOPER]: 2,
  [UserRole.MANAGER]: 3,
  [UserRole.ADMIN]: 4,
};

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access token required' });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = verifyAccessToken(token);
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({ where: { id: decoded.id } });
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid access token' });
  }
};

export const authorize = (requiredRole: UserRole) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (roleHierarchy[req.user.role] < roleHierarchy[requiredRole]) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};