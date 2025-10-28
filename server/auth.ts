import bcrypt from "bcryptjs";
import { storage } from "./storage";
import type { Usuario, RegistroUsuario, LoginUsuario } from "@shared/schema";

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export async function registerUser(data: RegistroUsuario): Promise<{ success: boolean; user?: Usuario; error?: string }> {
  try {
    const existingUser = await storage.getUsuarioByEmail(data.email);
    
    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }
    
    const hashedPassword = await hashPassword(data.contrasena);
    
    const newUser = await storage.createUsuario({
      email: data.email,
      contrasenaHash: hashedPassword,
      nombre: data.nombre,
      idiomaPreferido: "es",
      unidades: "metric",
    });
    
    return { success: true, user: newUser };
  } catch (error) {
    console.error("Error registering user:", error);
    return { success: false, error: "Failed to register user" };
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
