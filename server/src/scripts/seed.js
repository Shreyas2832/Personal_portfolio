import bcrypt from 'bcryptjs';
import { config } from '../config/index.js';
import { storage, getDefaultContent, initDirectories } from '../services/storageService.js';

async function seed() {
  console.log('[Seed] Initializing storage directories...');
  initDirectories();

  console.log('[Seed] Generating default published and draft content...');
  const defaultData = getDefaultContent();
  storage.writePublishedSync(defaultData);
  storage.writeDraftSync(defaultData);
  storage.writeMessagesSync([]);

  console.log('[Seed] Creating initial master admin account...');
  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(config.initialAdmin.password, salt);

  const authData = {
    email: config.initialAdmin.email.toLowerCase().trim(),
    passwordHash,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  storage.writeAuthSync(authData);

  console.log('--------------------------------------------------');
  console.log('✅ Portfolio Seed Completed Successfully!');
  console.log(`👤 Admin Email:    ${config.initialAdmin.email}`);
  console.log(`🔑 Admin Password: ${config.initialAdmin.password}`);
  console.log('--------------------------------------------------');
}

seed().catch(err => {
  console.error('[Seed Error]', err);
  process.exit(1);
});

