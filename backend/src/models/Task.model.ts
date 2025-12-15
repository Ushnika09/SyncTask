import mongoose, { Document, Schema } from 'mongoose';
import { TaskStatus, TaskPriority, TASK_STATUSES, TASK_PRIORITIES } from '../utils/constants';

export interface ITask extends Document {
  title: string;
  description?: string;
  dueDate?: Date;
  priority: TaskPriority;
  status: TaskStatus;
  creator: mongoose.Types.ObjectId;
  assignedTo: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      trim: true
    },
    dueDate: {
      type: Date
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: TaskPriority.MEDIUM
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: TaskStatus.TODO
    },
    creator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes for efficient queries
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ creator: 1 });
taskSchema.index({ dueDate: 1 });

export const Task = mongoose.model<ITask>('Task', taskSchema);
