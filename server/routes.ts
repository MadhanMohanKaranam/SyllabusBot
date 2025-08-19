import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatSchema, insertMessageSchema, insertFileSchema } from "@shared/schema";
import { generateSyllabusResponse, generateChatTitle } from "./openai";
import { extractTextFromFile, validateFileType, validateFileSize } from "./fileProcessor";
import multer from "multer";
import path from "path";
import { promises as fs } from "fs";

interface MulterRequest extends Request {
  files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
}

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all chats
  app.get("/api/chats", async (req, res) => {
    try {
      const chats = await storage.getChats();
      res.json(chats);
    } catch (error) {
      console.error("Error fetching chats:", error);
      res.status(500).json({ error: "Failed to fetch chats" });
    }
  });

  // Create a new chat
  app.post("/api/chats", async (req, res) => {
    try {
      const validatedData = insertChatSchema.parse(req.body);
      const chat = await storage.createChat(validatedData);
      res.json(chat);
    } catch (error) {
      console.error("Error creating chat:", error);
      res.status(400).json({ error: "Invalid chat data" });
    }
  });

  // Delete a chat
  app.delete("/api/chats/:id", async (req, res) => {
    try {
      await storage.deleteChat(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting chat:", error);
      res.status(500).json({ error: "Failed to delete chat" });
    }
  });

  // Get messages for a chat
  app.get("/api/chats/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessagesByChatId(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send a message and get AI response
  app.post("/api/chats/:id/messages", async (req, res) => {
    try {
      const chatId = req.params.id;
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        chatId,
        role: 'user'
      });

      // Save user message
      const userMessage = await storage.createMessage(validatedData);

      // Get all uploaded files for context
      const files = await storage.getFiles();
      const syllabusContent = files
        .map(file => `File: ${file.originalName}\n${file.extractedText || ''}`)
        .join('\n\n');

      // Generate AI response
      const aiResponseContent = await generateSyllabusResponse(
        validatedData.content,
        syllabusContent
      );

      // Save AI response
      const aiMessage = await storage.createMessage({
        chatId,
        content: aiResponseContent,
        role: 'assistant'
      });

      // Update chat title if this is the first message
      const messages = await storage.getMessagesByChatId(chatId);
      if (messages.length === 2) { // user message + ai response
        const newTitle = await generateChatTitle(validatedData.content);
        // Note: In a real implementation, you'd want to update the chat title in storage
      }

      res.json({ userMessage, aiMessage });
    } catch (error) {
      console.error("Error processing message:", error);
      res.status(500).json({ error: "Failed to process message" });
    }
  });

  // Upload files
  app.post("/api/files/upload", upload.array('files'), async (req: any, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedFiles = [];

      for (const file of req.files) {
        // Validate file type and size
        if (!validateFileType(file.mimetype)) {
          await fs.unlink(file.path); // Clean up uploaded file
          return res.status(400).json({ 
            error: `Unsupported file type: ${file.originalname}` 
          });
        }

        if (!validateFileSize(file.size)) {
          await fs.unlink(file.path); // Clean up uploaded file
          return res.status(400).json({ 
            error: `File too large: ${file.originalname}` 
          });
        }

        // Extract text from file
        const extractedText = await extractTextFromFile(file.path, file.mimetype);

        // Save file info to storage
        const fileData = await storage.createFile({
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size.toString(),
          extractedText
        });

        uploadedFiles.push(fileData);

        // Clean up uploaded file after processing
        await fs.unlink(file.path);
      }

      res.json(uploadedFiles);
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  });

  // Get all uploaded files
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getFiles();
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });

  // Delete a file
  app.delete("/api/files/:id", async (req, res) => {
    try {
      await storage.deleteFile(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
