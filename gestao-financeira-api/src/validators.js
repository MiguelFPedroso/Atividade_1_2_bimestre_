const { z } = require('zod');

const categoryCreateSchema = z.object({
  name: z.string().trim().min(2),
  displayName: z.string().trim().min(2),
  icon: z.string().trim().min(1),
  background: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  isIncome: z.boolean()
});

const categoryUpdateSchema = categoryCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Informe ao menos um campo para atualizar.'
);

const transactionCreateSchema = z.object({
  description: z.string().trim().min(1),
  value: z.number().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  categoryId: z.string().trim().min(1)
});

const transactionUpdateSchema = transactionCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Informe ao menos um campo para atualizar.'
);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function validate(schema, data) {
  const result = schema.safeParse(data);

  if (result.success) {
    return { data: result.data };
  }

  return {
    error: {
      error: 'Dados inválidos',
      details: result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    }
  };
}

module.exports = {
  categoryCreateSchema,
  categoryUpdateSchema,
  loginSchema,
  transactionCreateSchema,
  transactionUpdateSchema,
  validate
};
