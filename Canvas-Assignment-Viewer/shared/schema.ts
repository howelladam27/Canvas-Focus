import { z } from "zod";

// No database tables needed for this client-side API viewer app
// We just define a dummy schema to satisfy the template requirements
export const dummySchema = z.object({
  id: z.number(),
});
