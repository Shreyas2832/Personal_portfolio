import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import writeFileAtomic from 'write-file-atomic';
import { put, get } from '@vercel/blob';
import { config } from '../config/index.js';

const BLOB_KEYS = {
  published: 'data/published.json',
  draft: 'data/draft.json',
  messages: 'data/messages.json',
  auth: 'data/auth.json',
};

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

// Ensure required local directories exist (no-op on Vercel read-only filesystem)
export function initDirectories() {
  if (hasBlobToken() || process.env.VERCEL === '1') {
    return;
  }

  const dirs = [
    config.paths.dataDir,
    config.paths.backupsDir,
    config.paths.uploadsDir,
    config.paths.imagesDir,
    config.paths.resumesDir,
  ];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

// Clean default content for Shreyas Dorugade
export function getDefaultContent() {
  return {
    profile: {
      name: 'Shreyas Dorugade',
      title: 'Software Engineer',
      location: 'Mumbai, India',
      shortIntro: 'Software Engineer based in Mumbai, India.',
      bio: 'Software Engineer based in Mumbai, India.',
      aboutDetails: {
        background: '',
        whatIEnjoyBuilding: '',
        currentFocus: '',
        openToOpportunities: [],
      },
      profilePhotoUrl: '',
      email: 'shreyas.dorugade@example.com',
      githubUrl: '',
      linkedinUrl: '',
      phone: '',
      resumeUrl: '',
      nowBuilding: '',
      updatedAt: new Date().toISOString(),
    },
    projects: [],
    skills: [],
    experience: [],
    education: [],
    certifications: [],
    awards: [],
    testimonials: [],
    blogPosts: [],
  };
}

async function readJsonFromBlob(pathname) {
  try {
    const result = await get(pathname, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return null;
    }
    const text = await new Response(result.stream).text();
    return JSON.parse(text);
  } catch (err) {
    if (err?.name === 'BlobNotFoundError' || err?.statusCode === 404) {
      return null;
    }
    throw err;
  }
}

async function writeJsonToBlob(pathname, data) {
  await put(pathname, JSON.stringify(data, null, 2), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

export class StorageService {
  constructor() {
    initDirectories();
    if (!hasBlobToken() && process.env.VERCEL !== '1') {
      this.ensureInitializedSync();
    }
  }

  isBlobEnabled() {
    return hasBlobToken();
  }

  ensureInitializedSync() {
    if (!fs.existsSync(config.paths.publishedFile)) {
      this.writePublishedSync(getDefaultContent());
    }
    if (!fs.existsSync(config.paths.draftFile)) {
      const published = this.readPublishedSync();
      this.writeDraftSync(published);
    }
    if (!fs.existsSync(config.paths.messagesFile)) {
      this.writeMessagesSync([]);
    }
  }

  // --- Sync local filesystem helpers ---
  readPublishedSync() {
    try {
      const raw = fs.readFileSync(config.paths.publishedFile, 'utf8');
      return JSON.parse(raw);
    } catch {
      return getDefaultContent();
    }
  }

  writePublishedSync(data) {
    writeFileAtomic.sync(config.paths.publishedFile, JSON.stringify(data, null, 2), 'utf8');
  }

  readDraftSync() {
    try {
      const raw = fs.readFileSync(config.paths.draftFile, 'utf8');
      return JSON.parse(raw);
    } catch {
      return this.readPublishedSync();
    }
  }

  writeDraftSync(data) {
    writeFileAtomic.sync(config.paths.draftFile, JSON.stringify(data, null, 2), 'utf8');
  }

  readMessagesSync() {
    try {
      const raw = fs.readFileSync(config.paths.messagesFile, 'utf8');
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  writeMessagesSync(messages) {
    writeFileAtomic.sync(config.paths.messagesFile, JSON.stringify(messages, null, 2), 'utf8');
  }

  readAuthSync() {
    try {
      if (!fs.existsSync(config.paths.authFile)) return null;
      const raw = fs.readFileSync(config.paths.authFile, 'utf8');
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  writeAuthSync(authData) {
    writeFileAtomic.sync(config.paths.authFile, JSON.stringify(authData, null, 2), 'utf8');
  }

  // --- Unified async API (supports both Vercel Blob and local disk) ---
  async readPublished() {
    if (this.isBlobEnabled()) {
      const data = await readJsonFromBlob(BLOB_KEYS.published);
      if (data) return data;
      const seed = this.readPublishedSync();
      await writeJsonToBlob(BLOB_KEYS.published, seed);
      return seed;
    }
    return this.readPublishedSync();
  }

  async writePublished(data) {
    if (this.isBlobEnabled()) {
      await writeJsonToBlob(BLOB_KEYS.published, data);
      return;
    }
    this.writePublishedSync(data);
  }

  async readDraft() {
    if (this.isBlobEnabled()) {
      const data = await readJsonFromBlob(BLOB_KEYS.draft);
      if (data) return data;
      const published = await this.readPublished();
      await writeJsonToBlob(BLOB_KEYS.draft, published);
      return published;
    }
    return this.readDraftSync();
  }

  async writeDraft(data) {
    if (this.isBlobEnabled()) {
      await writeJsonToBlob(BLOB_KEYS.draft, data);
      return;
    }
    this.writeDraftSync(data);
  }

  async publishDraft() {
    const draft = await this.readDraft();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = `backup-${timestamp}.json`;
    const currentPublished = await this.readPublished();

    if (this.isBlobEnabled()) {
      await writeJsonToBlob(`data/backups/${backupName}`, currentPublished);
      await this.writePublished(draft);
    } else {
      const backupPath = path.join(config.paths.backupsDir, backupName);
      writeFileAtomic.sync(backupPath, JSON.stringify(currentPublished, null, 2), 'utf8');
      this.writePublishedSync(draft);
    }

    return {
      success: true,
      backupFile: backupName,
      publishedAt: new Date().toISOString(),
    };
  }

  async discardDraft() {
    const published = await this.readPublished();
    await this.writeDraft(published);
    return { success: true, message: 'Draft reverted to current published state.' };
  }

  async readMessages() {
    if (this.isBlobEnabled()) {
      const messages = await readJsonFromBlob(BLOB_KEYS.messages);
      if (Array.isArray(messages)) return messages;
      await writeJsonToBlob(BLOB_KEYS.messages, []);
      return [];
    }
    return this.readMessagesSync();
  }

  async writeMessages(messages) {
    if (this.isBlobEnabled()) {
      await writeJsonToBlob(BLOB_KEYS.messages, messages);
      return;
    }
    this.writeMessagesSync(messages);
  }

  async addMessage(msg) {
    const messages = await this.readMessages();
    const newMsg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      ...msg,
      createdAt: new Date().toISOString(),
      read: false,
    };
    messages.unshift(newMsg);
    await this.writeMessages(messages);
    return newMsg;
  }

  async deleteMessage(id) {
    const messages = (await this.readMessages()).filter((m) => m.id !== id);
    await this.writeMessages(messages);
    return true;
  }

  async markMessageRead(id) {
    const messages = (await this.readMessages()).map((m) => {
      if (m.id === id) return { ...m, read: true };
      return m;
    });
    await this.writeMessages(messages);
    return true;
  }

  async readAuth() {
    if (this.isBlobEnabled()) {
      return await readJsonFromBlob(BLOB_KEYS.auth);
    }
    return this.readAuthSync();
  }

  async writeAuth(authData) {
    if (this.isBlobEnabled()) {
      await writeJsonToBlob(BLOB_KEYS.auth, authData);
      return;
    }
    this.writeAuthSync(authData);
  }

  // --- Binary asset storage (images & resumes) ---
  async saveUpload(folder, filename, buffer, contentType) {
    const publicUrl = `/uploads/${folder}/${filename}`;

    if (this.isBlobEnabled()) {
      await put(`uploads/${folder}/${filename}`, buffer, {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType,
      });
      return publicUrl;
    }

    initDirectories();
    const targetDir = folder === 'resumes' ? config.paths.resumesDir : config.paths.imagesDir;
    const filePath = path.join(targetDir, filename);
    fs.writeFileSync(filePath, buffer);
    return publicUrl;
  }

  async getUpload(folder, filename) {
    const safeName = path.basename(filename);

    if (this.isBlobEnabled()) {
      try {
        const result = await get(`uploads/${folder}/${safeName}`, {
          access: 'private',
          useCache: true,
        });
        if (!result || result.statusCode !== 200 || !result.stream) {
          return null;
        }
        return {
          stream: Readable.fromWeb(result.stream),
          contentType: result.blob.contentType || 'application/octet-stream',
          size: result.blob.size,
        };
      } catch (err) {
        if (err?.name === 'BlobNotFoundError' || err?.statusCode === 404) {
          return null;
        }
        throw err;
      }
    }

    const targetDir = folder === 'resumes' ? config.paths.resumesDir : config.paths.imagesDir;
    const filePath = path.join(targetDir, safeName);
    if (!fs.existsSync(filePath)) return null;

    const ext = path.extname(safeName).toLowerCase();
    const mimeMap = {
      '.pdf': 'application/pdf',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
    };

    return {
      stream: fs.createReadStream(filePath),
      contentType: mimeMap[ext] || 'application/octet-stream',
    };
  }
}

export const storage = new StorageService();
