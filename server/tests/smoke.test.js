import http from 'http';
import app from '../src/index.js';
import { config } from '../src/config/index.js';

let server;
const PORT = 5055; // Use dedicated port for automated testing
const BASE_URL = `http://127.0.0.1:${PORT}`;

let authCookie = '';

async function testFetch(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(authCookie ? { Cookie: authCookie } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Extract set-cookie if present
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) {
    authCookie = setCookie.split(';')[0];
  }

  const data = await response.json().catch(() => ({}));
  return { status: response.status, data, headers: response.headers };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting Automated API Smoke & Security Test Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    process.stdout.write(`• ${name}... `);
    try {
      await fn();
      console.log('✅ PASSED');
      passed++;
    } catch (err) {
      console.log('❌ FAILED');
      console.error('  Error:', err.message);
      failed++;
    }
  }

  // 1. Health
  await test('Server Health Check (GET /api/health)', async () => {
    const res = await testFetch('/api/health');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.status === 'ok', 'Status was not ok');
  });

  // 2. Public Profile
  await test('Public Profile (GET /api/public/profile)', async () => {
    const res = await testFetch('/api/public/profile');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.success === true, 'Expected success: true');
    assert(res.data.profile.name, 'Expected profile name to exist');
  });

  // 3. Public Projects
  let testSlug = '';
  await test('Public Projects Listing (GET /api/public/projects)', async () => {
    const res = await testFetch('/api/public/projects');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.data.projects), 'Expected projects array');
    if (res.data.projects.length > 0) {
      testSlug = res.data.projects[0].slug;
    }
  });

  // 4. Public Project Case Study
  await test(`Public Project Case Study (GET /api/public/projects/${testSlug || 'nonexistent'})`, async () => {
    if (testSlug) {
      const res = await testFetch(`/api/public/projects/${testSlug}`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      assert(res.data.project.slug === testSlug, 'Slug mismatch');
      assert(res.data.project.caseStudy, 'Expected case study object');
    } else {
      const res = await testFetch('/api/public/projects/nonexistent-slug');
      assert(res.status === 404, `Expected 404 for missing project, got ${res.status}`);
    }
  });

  // 5. Public Skills (Grouped)
  await test('Public Skills Grouped (GET /api/public/skills)', async () => {
    const res = await testFetch('/api/public/skills');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.grouped, 'Expected grouped skills object');
    assert(res.data.grouped['Programming languages'], 'Expected Programming languages group');
  });

  // 6. Public Experience
  await test('Public Experience (GET /api/public/experience)', async () => {
    const res = await testFetch('/api/public/experience');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.data.experience), 'Expected experience array');
  });

  // 7. Public Resume Download Route
  await test('Public Resume Download Stream (GET /api/public/resume)', async () => {
    const res = await fetch(`${BASE_URL}/api/public/resume`);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const contentType = res.headers.get('content-type');
    assert(contentType.includes('application/pdf'), `Expected PDF content-type, got ${contentType}`);
  });

  // 8. Contact Submission - Spam Honeypot Protection
  await test('Contact Form Honeypot Protection (POST /api/public/contact with honeypot)', async () => {
    const res = await testFetch('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Bot User',
        email: 'bot@spam.com',
        message: 'Buy cheap watches now!',
        website_hp: 'spam-bot-trap',
      }),
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    // Should be silently dropped without saved message
  });

  // 9. Contact Submission - Valid Message
  let testMessageId = '';
  await test('Contact Form Valid Submission (POST /api/public/contact)', async () => {
    const res = await testFetch('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alex Recruiter',
        email: 'alex@toptech.com',
        message: 'We are very impressed by your distributed systems work and want to chat.',
      }),
    });
    assert(res.status === 201, `Expected 201, got ${res.status}`);
    assert(res.data.delivery.storedLocally === true, 'Expected storedLocally: true');
    testMessageId = res.data.messageId;
  });

  // 10. Security: Unauthenticated Admin Endpoint Protection
  await test('Security: Reject unauthenticated request to /api/admin/overview', async () => {
    authCookie = ''; // Clear cookie
    const res = await testFetch('/api/admin/overview');
    assert(res.status === 401, `Expected 401 Unauthorized, got ${res.status}`);
  });

  // 11. Security: Reject Invalid Login Credentials
  await test('Security: Reject invalid password on /api/auth/login', async () => {
    const res = await testFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: config.initialAdmin.email,
        password: 'WrongPassword123!',
      }),
    });
    assert(res.status === 401, `Expected 401 Unauthorized, got ${res.status}`);
  });

  // 12. Authentication: Valid Login
  await test('Authentication: Valid Master Login (POST /api/auth/login)', async () => {
    const res = await testFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: config.initialAdmin.email,
        password: config.initialAdmin.password,
      }),
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.success === true, 'Login expected success: true');
    assert(authCookie.includes('token='), 'Expected auth cookie to be set');
  });

  // 13. Authentication: Check Session (/api/auth/me)
  await test('Authentication Session Check (GET /api/auth/me)', async () => {
    const res = await testFetch('/api/auth/me');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.authenticated === true, 'Expected authenticated: true');
    assert(res.data.user.email === config.initialAdmin.email.toLowerCase(), 'Email mismatch');
  });

  // 14. Admin: Get Overview Stats (/api/admin/overview)
  await test('Admin Overview Stats (GET /api/admin/overview)', async () => {
    const res = await testFetch('/api/admin/overview');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.stats.totalMessages >= 1, 'Expected at least 1 message from step 9');
  });

  // 15. Admin: Read Draft State (/api/admin/draft)
  await test('Admin Draft State (GET /api/admin/draft)', async () => {
    const res = await testFetch('/api/admin/draft');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.draft.projects, 'Expected draft projects array');
  });

  // 16. Admin: Create and Delete Project in Draft
  const tempProjectId = `test-proj-${Date.now()}`;
  await test('Admin Project Lifecycle: Create & Delete in Draft', async () => {
    // Create
    const createRes = await testFetch('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify({
        id: tempProjectId,
        slug: `test-temporary-project-${Date.now()}`,
        title: 'Temporary Test Benchmark Engine',
        shortDescription: 'Created during automated API test suite.',
        category: 'Testing',
        completionDate: '2026',
        featured: false,
        status: 'draft',
        order: 99,
        screenshotUrl: '',
        liveDemoUrl: '',
        githubUrl: '',
        role: 'Tester',
        techStack: ['Node.js', 'Express'],
        caseStudy: {
          overview: 'Test overview',
        },
      }),
    });
    assert(createRes.status === 201, `Create expected 201, got ${createRes.status}`);

    // Delete
    const deleteRes = await testFetch(`/api/admin/projects/${tempProjectId}`, {
      method: 'DELETE',
    });
    assert(deleteRes.status === 200, `Delete expected 200, got ${deleteRes.status}`);
  });

  // 17. Admin: Update Skills Section in Draft
  await test('Admin Content Update: Skills (PUT /api/admin/content/skills)', async () => {
    const draftRes = await testFetch('/api/admin/draft');
    const existingSkills = draftRes.data.draft.skills || [];

    const updateRes = await testFetch('/api/admin/content/skills', {
      method: 'PUT',
      body: JSON.stringify({
        items: existingSkills,
      }),
    });
    assert(updateRes.status === 200, `Update expected 200, got ${updateRes.status}`);
  });

  // 18. Admin: Publish Draft to Live Site
  await test('Admin Publishing Lifecycle (POST /api/admin/publish)', async () => {
    const res = await testFetch('/api/admin/publish', {
      method: 'POST',
    });
    assert(res.status === 200, `Publish expected 200, got ${res.status}`);
    assert(res.data.success === true, 'Expected success: true');
  });

  // 18b. Admin: Clean up test contact message
  await test('Admin Cleanup: Delete Test Contact Message', async () => {
    if (testMessageId) {
      const res = await testFetch(`/api/admin/messages/${testMessageId}`, {
        method: 'DELETE',
      });
      assert(res.status === 200, `Delete message expected 200, got ${res.status}`);
    }
  });

  // 19. Authentication: Logout
  await test('Authentication Logout (POST /api/auth/logout)', async () => {
    const res = await testFetch('/api/auth/logout', {
      method: 'POST',
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  console.log('\n====================================================');
  console.log(`Test Results: ${passed} passed, ${failed} failed.`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

// Start temporary test server
server = app.listen(PORT, async () => {
  try {
    await runTests();
  } catch (err) {
    console.error('Fatal Test Runner Error:', err);
    process.exit(1);
  } finally {
    server.close(() => {
      console.log('Test server closed cleanly.');
      process.exit(0);
    });
  }
});
