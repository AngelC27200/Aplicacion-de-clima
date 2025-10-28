import { db, schema } from "./db";
import { eq, and, desc } from "drizzle-orm";
import type { 
  Usuario, 
  InsertUsuario, 
  UbicacionFavorita, 
  InsertUbicacionFavorita,
  ConsultaClima,
  InsertConsultaClima 
} from "@shared/schema";

export interface IStorage {
  // Usuario methods
  createUsuario(usuario: any): Promise<Usuario>;
  getUsuarioByEmail(email: string): Promise<Usuario | undefined>;
  getUsuarioById(id: number): Promise<Usuario | undefined>;
  updateUsuarioConfig(id: number, config: { idioma?: string; unidades?: string; notificarAlertas?: boolean }): Promise<void>;
  
  // Email verification methods
  getUsuarioByVerificationToken(token: string): Promise<Usuario | undefined>;
  markEmailVerified(id: number): Promise<void>;
  
  // Password reset methods
  setPasswordResetToken(id: number, token: string, expiration: Date): Promise<void>;
  getUsuarioByResetToken(token: string): Promise<Usuario | undefined>;
  resetPassword(id: number, passwordHash: string): Promise<void>;
  
  // Favoritos methods
  getFavoritosByUsuario(usuarioId: number): Promise<UbicacionFavorita[]>;
  addFavorito(favorito: InsertUbicacionFavorita): Promise<UbicacionFavorita>;
  removeFavorito(usuarioId: number, ciudad: string, pais: string): Promise<void>;
  
  // Consultas clima methods (optional - for statistics)
  saveConsultaClima(consulta: InsertConsultaClima): Promise<void>;
  getConsultasRecientes(usuarioId: number, limit?: number): Promise<ConsultaClima[]>;
}

export class MySQLStorage implements IStorage {
  async createUsuario(usuario: InsertUsuario): Promise<Usuario> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result: any = await db.insert(schema.usuarios).values(usuario);
    const insertId = result.insertId;
    
    const newUser = await this.getUsuarioById(Number(insertId));
    if (!newUser) {
      throw new Error("Failed to create user");
    }
    
    return newUser;
  }

  async getUsuarioByEmail(email: string): Promise<Usuario | undefined> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result = await db
      .select()
      .from(schema.usuarios)
      .where(eq(schema.usuarios.email, email))
      .limit(1);
    
    return result[0];
  }

  async getUsuarioById(id: number): Promise<Usuario | undefined> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result = await db
      .select()
      .from(schema.usuarios)
      .where(eq(schema.usuarios.id, id))
      .limit(1);
    
    return result[0];
  }

  async updateUsuarioConfig(
    id: number, 
    config: { idioma?: string; unidades?: string; notificarAlertas?: boolean }
  ): Promise<void> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    await db
      .update(schema.usuarios)
      .set(config)
      .where(eq(schema.usuarios.id, id));
  }

  async getFavoritosByUsuario(usuarioId: number): Promise<UbicacionFavorita[]> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result = await db
      .select()
      .from(schema.ubicacionesFavoritas)
      .where(eq(schema.ubicacionesFavoritas.usuarioId, usuarioId))
      .orderBy(desc(schema.ubicacionesFavoritas.fechaAgregado));
    
    return result;
  }

  async addFavorito(favorito: InsertUbicacionFavorita): Promise<UbicacionFavorita> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result: any = await db
      .insert(schema.ubicacionesFavoritas)
      .values(favorito);
    
    const insertId = result.insertId;
    
    const newFavorito = await db
      .select()
      .from(schema.ubicacionesFavoritas)
      .where(eq(schema.ubicacionesFavoritas.id, Number(insertId)))
      .limit(1);
    
    return newFavorito[0];
  }

  async removeFavorito(usuarioId: number, ciudad: string, pais: string): Promise<void> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    await db
      .delete(schema.ubicacionesFavoritas)
      .where(
        and(
          eq(schema.ubicacionesFavoritas.usuarioId, usuarioId),
          eq(schema.ubicacionesFavoritas.ciudad, ciudad),
          eq(schema.ubicacionesFavoritas.pais, pais)
        )
      );
  }

  async saveConsultaClima(consulta: InsertConsultaClima): Promise<void> {
    if (!db) {
      return;
    }
    
    try {
      await db.insert(schema.consultasClima).values(consulta);
    } catch (error) {
      console.error("Error saving climate query:", error);
    }
  }

  async getConsultasRecientes(usuarioId: number, limit: number = 10): Promise<ConsultaClima[]> {
    if (!db) {
      return [];
    }
    
    const result = await db
      .select()
      .from(schema.consultasClima)
      .where(eq(schema.consultasClima.usuarioId, usuarioId))
      .orderBy(desc(schema.consultasClima.fechaConsulta))
      .limit(limit);
    
    return result;
  }

  // Email verification methods
  async getUsuarioByVerificationToken(token: string): Promise<Usuario | undefined> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result = await db
      .select()
      .from(schema.usuarios)
      .where(eq(schema.usuarios.tokenVerificacion, token))
      .limit(1);
    
    return result[0];
  }

  async markEmailVerified(id: number): Promise<void> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    await db
      .update(schema.usuarios)
      .set({ 
        emailVerificado: true,
        tokenVerificacion: null,
        tokenVerificacionExpiracion: null,
      })
      .where(eq(schema.usuarios.id, id));
  }

  // Password reset methods
  async setPasswordResetToken(id: number, token: string, expiration: Date): Promise<void> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    await db
      .update(schema.usuarios)
      .set({ 
        tokenRecuperacion: token,
        tokenRecuperacionExpiracion: expiration,
      })
      .where(eq(schema.usuarios.id, id));
  }

  async getUsuarioByResetToken(token: string): Promise<Usuario | undefined> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    const result = await db
      .select()
      .from(schema.usuarios)
      .where(eq(schema.usuarios.tokenRecuperacion, token))
      .limit(1);
    
    return result[0];
  }

  async resetPassword(id: number, passwordHash: string): Promise<void> {
    if (!db) {
      throw new Error("Database not connected");
    }
    
    await db
      .update(schema.usuarios)
      .set({ 
        contrasenaHash: passwordHash,
        tokenRecuperacion: null,
        tokenRecuperacionExpiracion: null,
      })
      .where(eq(schema.usuarios.id, id));
  }
}

export const storage = new MySQLStorage();
