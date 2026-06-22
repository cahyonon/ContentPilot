export interface Plan {
  id: string;
  name: string;
  priceUsd: number;
  priceIdr: number;
  accountsQuota: number;
  storageQuotaBytes: number;
  features: string[];
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  USER = "USER",
  ROOT = "ROOT",
  ADMIN = "ADMIN"
}

export interface User {
  id: string;
  email: string;
  passwordHash?: string;
  fullName: string;
  role: UserRole;
  country: string;
  timezone: string;
  language: string;
  currency: string;
  planId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SocialAccount {
  id: string;
  userId: string;
  platform: string;
  platformUsername: string;
  platformUserId: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  status: "ACTIVE" | "EXPIRED" | "MISSING_PERMISSION";
  createdAt: Date;
  updatedAt: Date;
}

export interface Gallery {
  id: string;
  userId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  url: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  userId: string;
  caption: string;
  mediaUrl?: string;
  status: "DRAFT" | "SCHEDULED" | "QUEUED" | "PUBLISHED" | "FAILED";
  scheduledAt?: Date;
  timezone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PostDestination {
  id: string;
  postId: string;
  platform: string;
  platformAccountId: string;
  status: "QUEUED" | "PUBLISHED" | "FAILED";
  errorMessage?: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PostComment {
  id: string;
  postId: string;
  commentText: string;
  delayMinutes: number;
  status: "PENDING" | "POSTED" | "FAILED";
  createdAt: Date;
  updatedAt: Date;
}
