import { AppError } from '../../shared/errors/AppError.js';

export function validateRegisterInput(body: unknown): {
  name: string;
  email: string;
  password: string;
} {
  const raw = (body ?? {}) as Record<string, unknown>;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const password = typeof raw.password === 'string' ? raw.password : '';

  if (name.length < 2 || name.length > 80) {
    throw new AppError(400, 'INVALID_NAME', 'Nama lengkap harus 2 hingga 80 karakter.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    throw new AppError(400, 'INVALID_EMAIL', 'Format alamat email tidak valid.');
  }
  if (password.length < 8 || password.length > 128) {
    throw new AppError(400, 'INVALID_PASSWORD', 'Kata sandi minimal 8 karakter.');
  }

  return { name, email, password };
}

export function validateLoginInput(body: unknown): {
  email: string;
  password: string;
} {
  const raw = (body ?? {}) as Record<string, unknown>;
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const password = typeof raw.password === 'string' ? raw.password : '';

  if (!email || !password) {
    throw new AppError(400, 'MISSING_CREDENTIALS', 'Email dan kata sandi wajib diisi.');
  }

  return { email, password };
}
