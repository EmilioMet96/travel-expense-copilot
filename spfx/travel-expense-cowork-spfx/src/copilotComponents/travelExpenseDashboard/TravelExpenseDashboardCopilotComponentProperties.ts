import { z } from 'zod';
import zodToJsonSchema from 'zod-to-json-schema';
import { expenseReportInputSchema } from '../../shared/expenseSchema.js';

const propertiesSchema = z.object({
  report: expenseReportInputSchema.describe(
    'A normalized travel expense report extracted only from documents accessible to Cowork. ' +
    'Use null for unknown fields, never invent values, and require at least one expense.'
  )
});

export type ITravelExpenseDashboardCopilotComponentProperties = z.infer<typeof propertiesSchema>;

export default zodToJsonSchema(propertiesSchema);
