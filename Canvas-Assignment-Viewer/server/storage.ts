export interface IStorage {
  // Empty storage as the app relies entirely on Canvas API directly
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
