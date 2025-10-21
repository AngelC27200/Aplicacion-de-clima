// This is a frontend-only weather app
// No backend storage is needed

export interface IStorage {}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
