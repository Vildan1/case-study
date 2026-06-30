import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { App } from '@tinyhttp/app';
import { cors } from '@tinyhttp/cors';
import { json } from 'milliparsec';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { randomUUID } from 'node:crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../mock-data.json');
const adapter = new JSONFile(dbPath);
const db = new Low(adapter, {});
await db.read();

const PORT = Number(process.env.PORT) || 4000;
const DEMO_TODAY = '2026-06-23';

function createToken(payload) {
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

function parseToken(header) {
  if (!header?.startsWith('Bearer ')) return null;
  try {
    return JSON.parse(Buffer.from(header.slice(7), 'base64url').toString());
  } catch {
    return null;
  }
}

function authRequired(req, res, next) {
  const user = parseToken(req.headers.authorization);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  req.user = user;
  next?.();
}

function adminOnly(req, res, next) {
  if (req.user.panel !== 'admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  next?.();
}

function canReview(role) {
  return role === 'Admin' || role === 'Moderator';
}

function getUserName(userId) {
  return db.data.users?.find((u) => u.id === userId)?.name ?? userId;
}

function filterTasks(query = {}) {
  let tasks = [...(db.data.tasks ?? [])];

  if (query.status) {
    tasks = tasks.filter((t) => t.status === query.status);
  }
  if (query.createdBy) {
    tasks = tasks.filter((t) => t.createdBy === query.createdBy);
  }
  if (query.priority) {
    tasks = tasks.filter((t) => t.priority === query.priority);
  }
  if (query.category) {
    tasks = tasks.filter((t) => t.category === query.category);
  }
  if (query.search) {
    const term = String(query.search).toLowerCase();
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        getUserName(t.createdBy).toLowerCase().includes(term),
    );
  }

  tasks.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return tasks;
}

function paginate(items, page = 1, limit = 10) {
  const total = items.length;
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

const app = new App();

app.use(cors());
app.use(json());
app.use((_req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next?.();
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/auth/login', async (req, res) => {
  const { email, password, panel = 'user' } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: 'Email ve şifre zorunludur' });
    return;
  }

  if (panel === 'admin') {
    const admin = db.data.adminUsers?.find(
      (u) => u.email === email && u.password === password,
    );
    if (!admin) {
      res.status(401).json({ error: 'Geçersiz email veya şifre' });
      return;
    }
    const { password: _, ...safeUser } = admin;
    res.json({
      token: createToken({
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        panel: 'admin',
      }),
      user: safeUser,
    });
    return;
  }

  const user = db.data.users?.find(
    (u) => u.email === email && u.password === password,
  );
  if (!user) {
    res.status(401).json({ error: 'Geçersiz email veya şifre' });
    return;
  }

  const { password: _, ...safeUser } = user;
  res.json({
    token: createToken({
      id: user.id,
      email: user.email,
      name: user.name,
      panel: 'user',
    }),
    user: safeUser,
  });
});

app.get('/users', authRequired, (_req, res) => {
  const users = (db.data.users ?? []).map(({ password: _, ...u }) => u);
  res.json(users);
});

app.get('/tasks', authRequired, (req, res) => {
  const filtered = filterTasks(req.query);
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  if (req.query.page || req.query.limit) {
    res.json(paginate(filtered, page, limit));
    return;
  }

  res.json(filtered);
});

app.get('/tasks/:id', authRequired, (req, res) => {
  const task = db.data.tasks?.find((t) => t.id === req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Talep bulunamadı' });
    return;
  }

  if (req.user.panel === 'user' && task.createdBy !== req.user.id) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  res.json(task);
});

app.post('/tasks', authRequired, async (req, res) => {
  if (req.user.panel !== 'user') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const { title, description, priority, category } = req.body ?? {};
  if (!title?.trim() || !description?.trim() || !priority || !category) {
    res.status(400).json({ error: 'Tüm zorunlu alanları doldurun' });
    return;
  }

  const now = new Date().toISOString();
  const task = {
    id: `tsk-${randomUUID().slice(0, 8)}`,
    title: title.trim(),
    description: description.trim(),
    priority,
    category,
    status: 'pending',
    createdBy: req.user.id,
    createdAt: now,
    updatedAt: now,
  };

  db.data.tasks.push(task);
  await db.write();
  res.status(201).json(task);
});

app.patch('/tasks/:id/approve', authRequired, adminOnly, async (req, res) => {
  if (!canReview(req.user.role)) {
    res.status(403).json({ error: 'Onay yetkiniz yok' });
    return;
  }

  const task = db.data.tasks?.find((t) => t.id === req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Talep bulunamadı' });
    return;
  }

  const now = new Date().toISOString();
  task.status = 'approved';
  task.reviewedBy = req.user.id;
  task.reviewedAt = now;
  task.updatedAt = now;
  delete task.rejectionReason;

  await db.write();
  res.json(task);
});

app.patch('/tasks/:id/reject', authRequired, adminOnly, async (req, res) => {
  if (!canReview(req.user.role)) {
    res.status(403).json({ error: 'Red yetkiniz yok' });
    return;
  }

  const { rejectionReason } = req.body ?? {};
  if (!rejectionReason?.trim()) {
    res.status(400).json({ error: 'Red sebebi zorunludur' });
    return;
  }

  const task = db.data.tasks?.find((t) => t.id === req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Talep bulunamadı' });
    return;
  }

  const now = new Date().toISOString();
  task.status = 'rejected';
  task.reviewedBy = req.user.id;
  task.reviewedAt = now;
  task.updatedAt = now;
  task.rejectionReason = rejectionReason.trim();

  await db.write();
  res.json(task);
});

app.get('/dashboard/stats', authRequired, (req, res) => {
  const tasks = db.data.tasks ?? [];

  if (req.user.panel === 'user') {
    const mine = tasks.filter((t) => t.createdBy === req.user.id);
    res.json({
      total: mine.length,
      pending: mine.filter((t) => t.status === 'pending').length,
      approved: mine.filter((t) => t.status === 'approved').length,
      rejected: mine.filter((t) => t.status === 'rejected').length,
    });
    return;
  }

  const isToday = (dateStr) => dateStr?.startsWith(DEMO_TODAY);

  res.json({
    pendingTotal: tasks.filter((t) => t.status === 'pending').length,
    approvedToday: tasks.filter(
      (t) => t.status === 'approved' && isToday(t.reviewedAt),
    ).length,
    rejectedToday: tasks.filter(
      (t) => t.status === 'rejected' && isToday(t.reviewedAt),
    ).length,
    priorityDistribution: {
      low: tasks.filter((t) => t.priority === 'low').length,
      normal: tasks.filter((t) => t.priority === 'normal').length,
      high: tasks.filter((t) => t.priority === 'high').length,
      urgent: tasks.filter((t) => t.priority === 'urgent').length,
    },
  });
});

app.get('/admin/users', authRequired, adminOnly, (req, res) => {
  if (req.user.role !== 'Admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  const users = (db.data.adminUsers ?? []).map(({ password: _, ...u }) => u);
  res.json(users);
});

app.post('/admin/users', authRequired, adminOnly, async (req, res) => {
  if (req.user.role !== 'Admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const { name, email, password, role } = req.body ?? {};
  if (!name?.trim() || !email?.trim() || !password || !role) {
    res.status(400).json({ error: 'Tüm alanlar zorunludur' });
    return;
  }

  if (db.data.adminUsers?.some((u) => u.email === email)) {
    res.status(409).json({ error: 'Bu email zaten kayıtlı' });
    return;
  }

  const user = {
    id: `adm-${randomUUID().slice(0, 8)}`,
    name: name.trim(),
    email: email.trim(),
    password,
    role,
  };

  db.data.adminUsers.push(user);
  await db.write();

  const { password: _, ...safeUser } = user;
  res.status(201).json(safeUser);
});

app.put('/admin/users/:id', authRequired, adminOnly, async (req, res) => {
  if (req.user.role !== 'Admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const index = db.data.adminUsers?.findIndex((u) => u.id === req.params.id);
  if (index === -1 || index === undefined) {
    res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    return;
  }

  const { name, email, password, role } = req.body ?? {};
  const existing = db.data.adminUsers[index];

  if (email && db.data.adminUsers.some((u) => u.email === email && u.id !== existing.id)) {
    res.status(409).json({ error: 'Bu email zaten kayıtlı' });
    return;
  }

  existing.name = name?.trim() || existing.name;
  existing.email = email?.trim() || existing.email;
  existing.role = role || existing.role;
  if (password) existing.password = password;

  await db.write();

  const { password: _, ...safeUser } = existing;
  res.json(safeUser);
});

app.delete('/admin/users/:id', authRequired, adminOnly, async (req, res) => {
  if (req.user.role !== 'Admin') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const index = db.data.adminUsers?.findIndex((u) => u.id === req.params.id);
  if (index === -1 || index === undefined) {
    res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    return;
  }

  if (req.params.id === req.user.id) {
    res.status(400).json({ error: 'Kendi hesabınızı silemezsiniz' });
    return;
  }

  db.data.adminUsers.splice(index, 1);
  await db.write();
  res.status(204).send('');
});

app.listen(PORT, () => {
  console.log(`Mock API running at http://localhost:${PORT}`);
});
