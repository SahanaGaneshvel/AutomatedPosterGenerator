import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
    user?: {
        _id: any;
        email?: string;
    };
}

export const firebaseAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // Mock auth for now
    req.user = {
        _id: 'mock-user-id',
        email: 'mock@example.com'
    };
    next();
};
