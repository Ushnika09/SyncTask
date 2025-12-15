import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { TaskService } from '../services/task.service';
import { createTaskSchema, updateTaskSchema } from '../dtos/task.dto';
import { getIO } from '../sockets/socket';

const taskService = new TaskService();

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const validatedData = createTaskSchema.parse(req.body);
    const task = await taskService.createTask(req.user!.id, validatedData);

    // Emit socket event
    const io = getIO();
    io.emit('task:created', task);

    res.status(201).json({ task });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(400).json({ error: error.message });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateTaskSchema.parse(req.body);
    
    const oldTask = await taskService.getTaskById(id);
    const task = await taskService.updateTask(id, req.user!.id, validatedData);

    // Emit socket event
    const io = getIO();
    io.emit('task:updated', task);

    // If assignee changed, emit specific event
    if (oldTask && validatedData.assignedTo && 
        oldTask.assignedTo._id.toString() !== validatedData.assignedTo) {
      io.emit('task:assigned', { task, assigneeId: validatedData.assignedTo });
    }

    res.json({ task });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(400).json({ error: error.message });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await taskService.deleteTask(id, req.user!.id);

    // Emit socket event
    const io = getIO();
    io.emit('task:deleted', { taskId: id });

    res.json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const task = await taskService.getTaskById(id);

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    res.json({ task });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters: any = {};

    if (req.query.assignedTo === 'me') {
      filters.assignedTo = req.user!.id;
    } else if (req.query.assignedTo) {
      filters.assignedTo = req.query.assignedTo;
    }

    if (req.query.createdBy === 'me') {
      filters.createdBy = req.user!.id;
    } else if (req.query.createdBy) {
      filters.createdBy = req.query.createdBy;
    }

    if (req.query.status) {
      filters.status = req.query.status;
    }

    if (req.query.priority) {
      filters.priority = req.query.priority;
    }

    if (req.query.overdue === 'true') {
      filters.overdue = true;
    }

    const tasks = await taskService.getTasks(filters);
    res.json({ tasks });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};