import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { AppError } from '../errors';

export const errorHandler: ErrorRequestHandler = (
    error: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    console.error('🚨 Error Handler:', error);

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            error: {
                message: error.message,
                statusCode: error.statusCode,
                isOperational: error.isOperational
            }
        });
        return;
    }

    res.status(500).json({
        success: false,
        error: {
            message: 'Erro interno do servidor',
            statusCode: 500,
            isOperational: false
        }
    });
};
