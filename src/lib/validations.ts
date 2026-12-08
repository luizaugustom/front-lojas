import * as z from 'zod';

/**
 * Valida CPF com dígitos verificadores
 */
export function isValidCPF(cpf: string): boolean {
  if (!cpf) return false;
  
  const numbers = cpf.replace(/\D/g, '');
  
  // Verifica se tem 11 dígitos
  if (numbers.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais (inválidos: 111.111.111-11, 222.222.222-22, etc)
  if (/^(\d)\1+$/.test(numbers)) return false;
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers.charAt(i)) * (10 - i);
  }
  let digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  if (digit !== parseInt(numbers.charAt(9))) return false;
  
  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers.charAt(i)) * (11 - i);
  }
  digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  if (digit !== parseInt(numbers.charAt(10))) return false;
  
  return true;
}

/**
 * Valida CNPJ com dígitos verificadores
 */
export function isValidCNPJ(cnpj: string): boolean {
  if (!cnpj) return false;
  
  const numbers = cnpj.replace(/\D/g, '');
  
  // Verifica se tem 14 dígitos
  if (numbers.length !== 14) return false;
  
  // Verifica se todos os dígitos são iguais (inválidos: 11.111.111/1111-11, etc)
  if (/^(\d)\1+$/.test(numbers)) return false;
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  let pos = 5;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(numbers.charAt(i)) * pos;
    pos = pos === 2 ? 9 : pos - 1;
  }
  let digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (digit !== parseInt(numbers.charAt(12))) return false;
  
  // Validação do segundo dígito verificador
  sum = 0;
  pos = 6;
  for (let i = 0; i < 13; i++) {
    sum += parseInt(numbers.charAt(i)) * pos;
    pos = pos === 2 ? 9 : pos - 1;
  }
  digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (digit !== parseInt(numbers.charAt(13))) return false;
  
  return true;
}

/**
 * Valida CPF ou CNPJ
 */
export function isValidCPFOrCNPJ(document: string): boolean {
  if (!document) return false;
  
  const numbers = document.replace(/\D/g, '');
  
  if (numbers.length === 11) {
    return isValidCPF(document);
  } else if (numbers.length === 14) {
    return isValidCNPJ(document);
  }
  
  return false;
}

// Helper para converter null em string vazia para campos opcionais
const optionalString = () => z.string().nullable().transform(val => val ?? '');
// Helper para campos opcionais que devem ser undefined quando vazios (não enviar)
const optionalStringOrUndefined = () => z.string().nullable().optional().transform(val => val === null || val === '' ? undefined : val);

// Auth Schemas
export const loginSchema = z.object({
  login: z.string().min(1, 'Login não pode ser vazio'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

// Product Schemas
export const productSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  barcode: z.string().min(1, 'Código de barras é obrigatório').max(255),
  price: z.number().positive('Preço deve ser positivo'),
  costPrice: z.number().positive('Preço de custo deve ser positivo').optional(),
  stockQuantity: z.number().min(0, 'Quantidade não pode ser negativa'),
  minStockQuantity: z.number().min(0, 'Quantidade mínima não pode ser negativa').optional(),
  category: optionalStringOrUndefined(),
  description: optionalStringOrUndefined(),
  expirationDate: optionalStringOrUndefined(),
  unitOfMeasure: z.enum(['kg', 'g', 'ml', 'l', 'm', 'cm', 'un']).optional(),
  ncm: z.string()
    .nullable()
    .optional()
    .refine(val => !val || val === '' || /^\d{8}$/.test(val), {
      message: 'NCM deve conter exatamente 8 dígitos numéricos'
    })
    .transform(val => val === null || val === '' ? undefined : val),
  cfop: z.string()
    .nullable()
    .optional()
    .refine(val => !val || val === '' || /^\d{4}$/.test(val), {
      message: 'CFOP deve conter exatamente 4 dígitos numéricos'
    })
    .transform(val => val === null || val === '' ? undefined : val),
});

// Schema para formulário de produto (inclui campos opcionais para edição)
export const productFormSchema = z.object({
  id: z.string().optional(), // Aceita qualquer formato de ID
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  barcode: z.string().min(1, 'Código de barras é obrigatório').max(255),
  price: z.number().positive('Preço deve ser positivo'),
  costPrice: z.number().positive('Preço de custo deve ser positivo').optional(),
  stockQuantity: z.number().min(0, 'Quantidade não pode ser negativa'),
  minStockQuantity: z.number().min(0, 'Quantidade mínima não pode ser negativa').optional(),
  lowStockAlertThreshold: z.number().int().min(0, 'Alerta de estoque baixo deve ser >= 0').optional(),
  category: optionalStringOrUndefined(),
  description: optionalStringOrUndefined(),
  expirationDate: optionalStringOrUndefined(),
  unitOfMeasure: z.enum(['kg', 'g', 'ml', 'l', 'm', 'cm', 'un']).nullable().optional(),
  ncm: z.string()
    .nullable()
    .optional()
    .refine(val => !val || val === '' || /^\d{8}$/.test(val), {
      message: 'NCM deve conter exatamente 8 dígitos numéricos'
    })
    .transform(val => val === null || val === '' ? undefined : val),
  cfop: z.string()
    .nullable()
    .optional()
    .refine(val => !val || val === '' || /^\d{4}$/.test(val), {
      message: 'CFOP deve conter exatamente 4 dígitos numéricos'
    })
    .transform(val => val === null || val === '' ? undefined : val),
  activityId: z.any().optional(), // Aceita qualquer tipo para evitar validação de UUID
  companyId: z.any().optional(), // Aceita qualquer tipo para evitar validação de UUID
});

// Sale Schemas
export const saleItemSchema = z.object({
  productId: z.string().min(1, 'ID do produto é obrigatório'),
  quantity: z.number().positive('Quantidade deve ser positiva'),
});

export const paymentMethodDetailSchema = z.object({
  method: z.enum(['cash', 'credit_card', 'debit_card', 'pix', 'installment']),
  amount: z.number().positive('Valor deve ser positivo'),
});

export const installmentDataSchema = z.object({
  installments: z.number().min(1, 'Mínimo 1 parcela').max(24, 'Máximo 24 parcelas'),
  installmentValue: z.number().positive('Valor da parcela deve ser positivo'),
  firstDueDate: z.date({ required_error: 'Data do primeiro vencimento é obrigatória' }),
  description: optionalStringOrUndefined(),
});

export const paymentMethodSchema = z.object({
  method: z.enum(['cash', 'credit_card', 'debit_card', 'pix', 'installment']),
  amount: z.number().positive('Valor deve ser positivo'),
  additionalInfo: optionalStringOrUndefined(),
});

export const saleSchema = z.object({
  items: z.array(saleItemSchema).min(1, 'Adicione pelo menos um produto'),
  paymentMethods: z.array(paymentMethodSchema).min(1, 'Selecione pelo menos uma forma de pagamento'),
  clientName: optionalString(),
  clientCpfCnpj: optionalString(),
  sellerId: z.string().optional(), // Aceita qualquer formato de ID
});

// Customer Schemas
export const customerAddressSchema = z.object({
  street: z.string().min(2, 'Rua deve ter no mínimo 2 caracteres'),
  number: z.string().min(1, 'Número é obrigatório'),
  complement: optionalString(),
  neighborhood: z.string().min(2, 'Bairro deve ter no mínimo 2 caracteres'),
  city: z.string().min(2, 'Cidade deve ter no mínimo 2 caracteres'),
  state: z.string().length(2, 'Estado deve ter 2 caracteres'),
  zipCode: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP inválido'),
});

export const customerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  email: optionalString(),
  phone: optionalString(),
  cpfCnpj: optionalString(),
  // IE do cliente (NF-e) — vazio = não contribuinte; "ISENTO" = isento
  stateRegistration: optionalString(),
  // Campos de endereço individuais para o formulário
  street: optionalString(),
  number: optionalString(),
  complement: optionalString(),
  district: optionalString(),
  city: optionalString(),
  state: optionalString(),
  zipCode: optionalString(),
});

// Bill Schemas
export const billRecurrenceTypeEnum = z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']);
export const billSchema = z.object({
  title: z.string().min(2, 'Título deve ter no mínimo 2 caracteres'),
  amount: z.number().positive('Valor deve ser positivo'),
  dueDate: z.string().min(1, 'Data de vencimento é obrigatória'),
  barcode: optionalString(),
  paymentInfo: optionalString(),
  recurrenceType: billRecurrenceTypeEnum.optional(),
  recurrenceEndDate: z.string().optional(),
});

// Cash Closure Schemas
export const openCashClosureSchema = z.object({
  openingBalance: z.number().min(0, 'Saldo inicial não pode ser negativo'),
});

export const closeCashClosureSchema = z.object({
  closingBalance: z.number().min(0, 'Saldo final não pode ser negativo'),
});

// Seller Schemas
export const createSellerSchema = z.object({
  login: z.string().email('Login deve ser um email válido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  cpf: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(val), {
      message: 'CPF deve estar no formato XXX.XXX.XXX-XX'
    })
    .optional(),
  birthDate: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => {
      if (val === '') return true;
      try {
        // Aceita tanto YYYY-MM-DD quanto ISO 8601
        const date = new Date(val);
        return !isNaN(date.getTime());
      } catch {
        return false;
      }
    }, {
      message: 'Data de nascimento deve ser uma data válida'
    })
    .optional(),
  email: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Email deve ser um email válido'
    })
    .optional(),
  phone: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || /^\(\d{2}\) \d{4,5}-\d{4}$/.test(val), {
      message: 'Telefone deve estar no formato (XX) XXXXX-XXXX'
    })
    .optional(),
  hasIndividualCash: z.boolean().optional(),
  nfeEmissionEnabled: z.boolean().optional(),
});

export const updateSellerSchema = z.object({
  login: z.string().email('Login deve ser um email válido'),
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255).optional(),
  cpf: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(val), {
      message: 'CPF deve estar no formato XXX.XXX.XXX-XX'
    })
    .optional(),
  birthDate: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => {
      if (val === '') return true;
      try {
        // Aceita tanto YYYY-MM-DD quanto ISO 8601
        const date = new Date(val);
        return !isNaN(date.getTime());
      } catch {
        return false;
      }
    }, {
      message: 'Data de nascimento deve ser uma data válida'
    })
    .optional(),
  email: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Email deve ser um email válido'
    })
    .optional(),
  phone: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || /^\(\d{2}\) \d{4,5}-\d{4}$/.test(val), {
      message: 'Telefone deve estar no formato (XX) XXXXX-XXXX'
    })
    .optional(),
  password: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || val.length >= 6, {
      message: 'Senha deve ter no mínimo 6 caracteres'
    })
    .optional(),
  confirmPassword: optionalString(),
  hasIndividualCash: z.boolean().optional(),
  nfeEmissionEnabled: z.boolean().optional(),
  commissionRate: z.number().min(0).max(100).optional(),
}).refine((data) => {
  if (data.password && data.password !== '') {
    return data.password === data.confirmPassword;
  }
  return true;
}, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
});

export const updateSellerProfileSchema = z.object({
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255).optional(),
  cpf: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(val), {
      message: 'CPF deve estar no formato XXX.XXX.XXX-XX'
    })
    .optional(),
  birthDate: optionalString(),
  email: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Email inválido'
    })
    .optional(),
  phone: z.string()
    .nullable()
    .transform(val => val ?? '')
    .refine((val) => val === '' || /^\(\d{2}\) \d{4,5}-\d{4}$/.test(val), {
      message: 'Telefone deve estar no formato (XX) XXXXX-XXXX'
    })
    .optional(),
});

// Installment Sale Schemas
export const installmentSaleSchema = z.object({
  description: optionalStringOrUndefined(),
});

// Report Schemas
export const reportSchema = z
  .object({
    reportType: z.enum(['sales', 'products', 'invoices', 'inbound_invoices', 'complete', 'cancelled_sales', 'sales_with_fiscal', 'sales_without_fiscal', 'time_clock']),
    format: z.enum(['json', 'xml', 'excel']),
    startDate: optionalString(),
    endDate: optionalString(),
    sellerId: optionalString(),
    includeDocuments: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    {
      message: 'Data final deve ser maior que data inicial',
      path: ['endDate'],
    }
  );

// ============================================================================
// Time Clock Schemas
// ============================================================================

const timeClockTypeEnum = z.enum(['ENTRY', 'LUNCH_OUT', 'LUNCH_IN', 'EXIT']);
const timeClockStatusEnum = z.enum(['VALID', 'PENDING_REVIEW', 'REJECTED', 'ADJUSTED']);
const optionalTimeString = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Horário inválido (use HH:mm)')
  .nullable()
  .optional();

export const registerTimeClockSchema = z.object({
  type: timeClockTypeEnum.optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  accuracyMeters: z.number().nonnegative().optional(),
  qrToken: z.string().optional(),
  deviceInfo: z.record(z.any()).optional(),
  notes: z.string().max(500).optional(),
});

export const timeClockConfigSchema = z.object({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radiusMeters: z.number().int().min(10).max(5000).optional(),
  requireQrCode: z.boolean().optional(),
  requireLocation: z.boolean().optional(),
  notifyOnEntryTime: optionalTimeString,
  notifyOnLunchOutTime: optionalTimeString,
  notifyOnLunchInTime: optionalTimeString,
  notifyOnExitTime: optionalTimeString,
  notificationsEnabled: z.boolean().optional(),
  lateToleranceMinutes: z.number().int().min(0).max(120).optional(),
});

export const adjustTimeClockSchema = z.object({
  type: timeClockTypeEnum.optional(),
  timestamp: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  reason: z
    .string()
    .min(3, 'Informe o motivo (mínimo 3 caracteres)')
    .max(500, 'Motivo muito longo'),
});

export const rejectTimeClockSchema = z.object({
  reason: z
    .string()
    .min(3, 'Informe o motivo da rejeição (mínimo 3 caracteres)')
    .max(500, 'Motivo muito longo'),
});

export const timeClockFilterSchema = z.object({
  sellerId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  type: timeClockTypeEnum.optional(),
  status: timeClockStatusEnum.optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(200).optional(),
  companyId: z.string().optional(),
});

export type RegisterTimeClockFormData = z.infer<typeof registerTimeClockSchema>;
export type TimeClockConfigFormData = z.infer<typeof timeClockConfigSchema>;
export type AdjustTimeClockFormData = z.infer<typeof adjustTimeClockSchema>;
export type RejectTimeClockFormData = z.infer<typeof rejectTimeClockSchema>;
export type TimeClockFilterFormData = z.infer<typeof timeClockFilterSchema>;
