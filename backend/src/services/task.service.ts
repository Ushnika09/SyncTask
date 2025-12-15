import { Task, ITask } from '../models/Task.model';
import { CreateTaskDTO, UpdateTaskDTO } from '../dtos/task.dto';
import { User } from '../models/User.model';
import mongoose from 'mongoose';

export class TaskService {
  async createTask(creatorId: string, data: CreateTaskDTO): Promise<ITask> {
    const assignee = await User.findById(data.assignedTo);
    if (!assignee) {
      throw new Error('Assigned user not found');
    }

    const task = await Task.create({
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      priority: data.priority,
      creator: creatorId,
      assignedTo: data.assignedTo
    });

    return await task.populate([
      { path: 'creator', select: 'name email' },
      { path: 'assignedTo', select: 'name email' }
    ]);
  }

  async updateTask(
    taskId: string,
    userId: string,
    data: UpdateTaskDTO
  ): Promise<ITask> {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    // Optional: only creator or assignee can update
    const isCreator = task.creator.toString() === userId;
    const isAssignee = task.assignedTo.toString() === userId;
    
    if (!isCreator && !isAssignee) {
      throw new Error('Not authorized to update this task');
    }

    if (data.assignedTo) {
      const assignee = await User.findById(data.assignedTo);
      if (!assignee) {
        throw new Error('Assigned user not found');
      }
    }

    Object.assign(task, {
      title: data.title ?? task.title,
      description: data.description !== undefined ? data.description : task.description,
      dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : task.dueDate,
      priority: data.priority ?? task.priority,
      status: data.status ?? task.status,
      assignedTo: data.assignedTo ?? task.assignedTo
    });

    await task.save();

    return await task.populate([
      { path: 'creator', select: 'name email' },
      { path: 'assignedTo', select: 'name email' }
    ]);
  }

  async deleteTask(taskId: string, userId: string): Promise<void> {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    // Only creator can delete
    if (task.creator.toString() !== userId) {
      throw new Error('Not authorized to delete this task');
    }

    await Task.findByIdAndDelete(taskId);
  }

  async getTaskById(taskId: string): Promise<ITask | null> {
    return await Task.findById(taskId).populate([
      { path: 'creator', select: 'name email' },
      { path: 'assignedTo', select: 'name email' }
    ]);
  }

  async getTasks(filters: {
    assignedTo?: string;
    createdBy?: string;
    status?: string;
    priority?: string;
    overdue?: boolean;
  }): Promise<ITask[]> {
    const query: any = {};

    if (filters.assignedTo) {
      query.assignedTo = filters.assignedTo;
    }

    if (filters.createdBy) {
      query.creator = filters.createdBy;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    if (filters.overdue) {
      query.dueDate = { $lt: new Date() };
      query.status = { $ne: 'Completed' };
    }

    return await Task.find(query)
      .populate([
        { path: 'creator', select: 'name email' },
        { path: 'assignedTo', select: 'name email' }
      ])
      .sort({ createdAt: -1 });
  }
}