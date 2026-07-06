import { Request, Response } from 'express';
import { prisma } from '../utils/db';

export const getHealth = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Check Database connection
    await prisma.$queryRaw`SELECT 1`;
    const dbStatus = 'connected';

    // 2. Gather System Metrics
    const uptime = process.uptime();
    const memoryUsage = process.memoryUsage();

    res.status(200).json({
      success: true,
      status: 'ok',
      message: 'Nexora API is running healthy',
      database: dbStatus,
      system: {
        uptime: `${Math.floor(uptime / 60)} minutes`,
        memoryUsage: {
          rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
          heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
          heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
        }
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health Check Error:', error);
    res.status(503).json({
      success: false,
      status: 'error',
      message: 'Service is experiencing issues',
      database: 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
};
