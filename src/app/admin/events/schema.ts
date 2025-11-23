import { z } from "zod";

export const menuItemSchema = z.object({
  course: z.string().min(1, "Course name is required"),
  description: z.string().min(1, "Description is required"),
});

export const eventFormSchema = z.object({
  title: z.string().min(3, "Titel is required"),
  date: z.string().min(1, "Date is required"),
  location: z.string().min(2),
  maxCapacity: z.number().int().min(1),
  pricePerPerson: z.number().min(0),
  depositAmount: z.number().min(0),
  imageUrl: z.union([z.string().url(), z.literal("")]).optional(),
  isPublished: z.boolean(),
  menuItems: z.array(menuItemSchema).min(1, "Add at least one menu item"),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

