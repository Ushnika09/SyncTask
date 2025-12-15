import { z } from 'zod';
import { TASK_STATUSES, TASK_PRIORITIES } from '../utils/constants';

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters').trim(),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(TASK_PRIORITIES as [string, ...string[]]).optional(),
  assignedTo: z.string().min(1, 'Assignee is required')
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(100).trim().optional(),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional().nullable(),
  priority: z.enum(TASK_PRIORITIES as [string, ...string[]]).optional(),
  status: z.enum(TASK_STATUSES as [string, ...string[]]).optional(),
  assignedTo: z.string().optional()
});

export type CreateTaskDTO = z.infer<typeof createTaskSchema>;
export type UpdateTaskDTO = z.infer<typeof updateTaskSchema>;