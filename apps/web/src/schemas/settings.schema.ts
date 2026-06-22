import { z } from "zod";

export const settingsSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters long"),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  country: z.string().min(1, "Please select a country"),
  timezone: z.string().min(1, "Please select a timezone"),
  language: z.string().min(1, "Please select a language"),
  dateFormat: z.string().optional(),
  weekStartDay: z.union([z.number(), z.string()]).optional(),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;
