import { type User, type InsertUser, type Chat, type InsertChat, type Message, type InsertMessage, type UploadedFile, type InsertFile } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createChat(chat: InsertChat): Promise<Chat>;
  getChats(): Promise<Chat[]>;
  getChatById(id: string): Promise<Chat | undefined>;
  deleteChat(id: string): Promise<void>;
  
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByChatId(chatId: string): Promise<Message[]>;
  deleteMessagesByChatId(chatId: string): Promise<void>;
  
  createFile(file: InsertFile): Promise<UploadedFile>;
  getFiles(): Promise<UploadedFile[]>;
  getFileById(id: string): Promise<UploadedFile | undefined>;
  deleteFile(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chats: Map<string, Chat>;
  private messages: Map<string, Message>;
  private files: Map<string, UploadedFile>;

  constructor() {
    this.users = new Map();
    this.chats = new Map();
    this.messages = new Map();
    this.files = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createChat(insertChat: InsertChat): Promise<Chat> {
    const id = randomUUID();
    const chat: Chat = { 
      ...insertChat, 
      id, 
      createdAt: new Date() 
    };
    this.chats.set(id, chat);
    return chat;
  }

  async getChats(): Promise<Chat[]> {
    return Array.from(this.chats.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getChatById(id: string): Promise<Chat | undefined> {
    return this.chats.get(id);
  }

  async deleteChat(id: string): Promise<void> {
    this.chats.delete(id);
    // Also delete associated messages
    await this.deleteMessagesByChatId(id);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = { 
      ...insertMessage, 
      id, 
      timestamp: new Date() 
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByChatId(chatId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.chatId === chatId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async deleteMessagesByChatId(chatId: string): Promise<void> {
    const messagesToDelete = Array.from(this.messages.entries())
      .filter(([_, message]) => message.chatId === chatId)
      .map(([id]) => id);
    
    messagesToDelete.forEach(id => this.messages.delete(id));
  }

  async createFile(insertFile: InsertFile): Promise<UploadedFile> {
    const id = randomUUID();
    const file: UploadedFile = { 
      ...insertFile, 
      id, 
      extractedText: insertFile.extractedText || null,
      uploadedAt: new Date() 
    };
    this.files.set(id, file);
    return file;
  }

  async getFiles(): Promise<UploadedFile[]> {
    return Array.from(this.files.values()).sort(
      (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()
    );
  }

  async getFileById(id: string): Promise<UploadedFile | undefined> {
    return this.files.get(id);
  }

  async deleteFile(id: string): Promise<void> {
    this.files.delete(id);
  }
}

export const storage = new MemStorage();
