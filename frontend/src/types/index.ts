export type Role = "ADMIN" | "USER";
export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELED";
export type TaskStatus =
  | "TO_DO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "DONE"
  | "CANCEL";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type ProjectRole = "MANAGER" | "MEMBER" | "VIEWER";
export type NotifType = "PROJECT" | "TASK" | "SYSTEM" | "DEADLINE";

export interface User {
  id: number;
  username: string;
  email?: string;
  fullName?: string;
  phoneNumber?: string;
  role: Role;
  avatarURL?: string;
  createdAt?: string;
}

export interface AuthPayload {
  userID: string;
  token: string;
  username: string;
  role: Role;
  Email: string;
  avatarURL?: string;
}

export interface ProjectMember {
  id: number;
  user: User;
  projectRole: ProjectRole;
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  user?: User;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  deadline?: string;
  createdAt?: string;
  updatedAt?: string;
  assignedTo?: User;
  project?: Pick<Project, "id" | "name" | "owner">;
  comments?: Comment[];
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
  updatedAt?: string;
  owner: User;
  tasks?: Task[];
  projectMembers?: ProjectMember[];
}

export interface Notification {
  id: number;
  message: string;
  read: boolean;
  createdAt: string;
  type?: NotifType;
  referenceId?: number;
  referenceName?: string;
  user?: User;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  totalUsers: number;
  tasksByStatus: {
    TO_DO: number;
    IN_PROGRESS: number;
    IN_REVIEW: number;
    DONE: number;
    CANCEL: number;
  };
  tasksOverdue: number;
  taskCompletionRate: number;
}

export interface ApiResponse<T> {
  timestamp: string;
  status: number;
  message: string;
  data: T;
}
