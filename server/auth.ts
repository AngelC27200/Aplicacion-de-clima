import bcrypt from "bcryptjs";
import crypto from "crypto";
import { storage } from "./storage";
import { enviarConfirmacionEmail, enviarRecuperacionPassword } from "./email";
import type { Usuario, RegistroUsuario, LoginUsuario } from "@shared/schema";

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export async function registerUser(data: RegistroUsuario): Promise<{ success: boolean; user?: Usuario; error?: string }> {
  try {
    const existingUser = await storage.getUsuarioByEmail(data.email);
    
    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }
    
    const hashedPassword = await hashPassword(data.contrasena);
    const verificationToken = generateToken();
    
    // Token de verificación expira en 24 horas
    const verificationExpiration = new Date();
    verificationExpiration.setHours(verificationExpiration.getHours() + 24);
    
    const newUser = await storage.createUsuario({
      email: data.email,
      contrasenaHash: hashedPassword,
      nombre: data.nombre,
      idioma: "es",
      unidades: "metric",
      tokenVerificacion: verificationToken,
      tokenVerificacionExpiracion: verificationExpiration,
    });
    
    // Enviar email de confirmación
    try {
      await enviarConfirmacionEmail(data.email, data.nombre || 'Usuario', verificationToken);
      console.log(`✓ Verification email sent to ${data.email}`);
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
      // No bloqueamos el registro si falla el email
    }
    
    return { success: true, user: newUser };
  } catch (error) {
    console.error("Error registering user:", error);
    return { success: false, error: "Failed to register user" };
  }
}

export async function verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
  try {
    const user = await storage.getUsuarioByVerificationToken(token);
    
    if (!user) {
      return { success: false, message: "Token de verificación inválido" };
    }
    
    if (user.tokenVerificacionExpiracion && new Date(user.tokenVerificacionExpiracion) < new Date()) {
      return { success: false, message: "El token de verificación ha expirado" };
    }
    
    if (user.emailVerificado) {
      return { success: true, message: "Email ya verificado" };
    }
    
    await storage.markEmailVerified(user.id);
    
    return { success: true, message: "Email verificado exitosamente" };
  } catch (error) {
    console.error("Error verifying email:", error);
    return { success: false, message: "Error al verificar email" };
  }
}

export async function requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  try {
    const user = await storage.getUsuarioByEmail(email);
    
    if (!user) {
      // Por seguridad, no revelamos si el email existe o no
      return { success: true, message: "Si el email existe, recibirás un enlace de recuperación" };
    }
    
    const resetToken = generateToken();
    
    // Token expira en 1 hora
    const tokenExpiration = new Date();
    tokenExpiration.setHours(tokenExpiration.getHours() + 1);
    
    await storage.setPasswordResetToken(user.id, resetToken, tokenExpiration);
    
    // Enviar email de recuperación
    try {
      await enviarRecuperacionPassword(user.email, user.nombre || 'Usuario', resetToken);
      console.log(`✓ Password reset email sent to ${user.email}`);
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);
      return { success: false, message: "Error al enviar email de recuperación" };
    }
    
    return { success: true, message: "Si el email existe, recibirás un enlace de recuperación" };
  } catch (error) {
    console.error("Error requesting password reset:", error);
    return { success: false, message: "Error al procesar solicitud" };
  }
}

export async function resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  try {
    const user = await storage.getUsuarioByResetToken(token);
    
    if (!user) {
      return { success: false, message: "Token de recuperación inválido" };
    }
    
    if (user.tokenRecuperacionExpiracion && new Date(user.tokenRecuperacionExpiracion) < new Date()) {
      return { success: false, message: "El token de recuperación ha expirado" };
    }
    
    const hashedPassword = await hashPassword(newPassword);
    await storage.resetPassword(user.id, hashedPassword);
    
    return { success: true, message: "Contraseña actualizada exitosamente" };
  } catch (error) {
    console.error("Error resetting password:", error);
    return { success: false, message: "Error al resetear contraseña" };
  }
}

export async function loginUser(data: LoginUsuario): Promise<{ success: boolean; user?: Usuario; error?: string }> {
  try {
    const user = await storage.getUsuarioByEmail(data.email);
    
    if (!user) {
      return { success: false, error: "Invalid email or password" };
    }
    
    const isPasswordValid = await verifyPassword(data.contrasena, user.contrasenaHash);
    
    if (!isPasswordValid) {
      return { success: false, error: "Invalid email or password" };
    }
    
    if (!user.estaActivo) {
      return { success: false, error: "Account is not active" };
    }
    
    return { success: true, user };
  } catch (error) {
    console.error("Error logging in:", error);
    return { success: false, error: "Failed to login" };
  }
}

export function getUserFromSession(req: any): Usuario | null {
  return req.session?.user || null;
}

export function isAuthenticated(req: any): boolean {
  return !!req.session?.userId;
}

export function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}
