import z from "zod";

export const UserSchema = z.object({
  id: z.string(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  created_at: z.date(),
});

export type User = z.infer<typeof UserSchema>;
