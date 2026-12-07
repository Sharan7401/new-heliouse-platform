import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { getDb, saveDb, resetDb } from './store.js';
import { AuthUser, Order, OrderStatus } from './types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'new-heliouse-qatar-2026-secret';

interface CredentialRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'super_admin' | 'seller';
  portalLabel: string;
  shopId?: string;
  shopName?: string;
  avatarInitial: string;
}

const ACCOUNTS: CredentialRecord[] = [
  {
    id: 'USR-ADMIN-1',
    name: 'Admin',
    email: 'admin@heliouse.qa',
    passwordHash: bcrypt.hashSync('Heliouse@2026', 8),
    role: 'super_admin',
    portalLabel: 'Super Admin',
    avatarInitial: 'A',
  },
  {
    id: 'USR-SELLER-1',
    name: 'Khalid',
    email: 'khalid@heliouse.qa',
    passwordHash: bcrypt.hashSync('Heliouse@2026', 8),
    role: 'seller',
    portalLabel: 'Shop Manager',
    shopId: 'SHP-ALR-001',
    shopName: 'Al Rayyan Shop',
    avatarInitial: 'K',
  },
];

function toAuthUser(rec: CredentialRecord): AuthUser {
  return {
    id: rec.id,
    name: rec.name,
    email: rec.email,
    role: rec.role,
    portalLabel: rec.portalLabel,
    shopId: rec.shopId,
    shopName: rec.shopName,
    avatarInitial: rec.avatarInitial,
  };
}

function signToken(user: AuthUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

interface AuthedRequest extends Request {
  user?: AuthUser;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET) as AuthUser;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function appendLog(user: string, action: string, module: string, description: string, critical = false) {
  const db = getDb();
  const now = new Date();
  db.activityLogs.unshift({
    id: `LOG-${Date.now()}`,
    user,
    action,
    module,
    description,
    ipAddress: '10.24.18.4',
    date: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    critical,
  });
  saveDb(db);
}

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '4mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'New Heliouse API', timestamp: new Date().toISOString() });
  });

  // Auth routes
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const normalized = String(email).trim().toLowerCase();
    const rec = ACCOUNTS.find((a) => a.email.toLowerCase() === normalized);
    if (!rec || !bcrypt.compareSync(String(password), rec.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password. Try admin@heliouse.qa / Heliouse@2026' });
      return;
    }
    const user = toAuthUser(rec);
    const token = signToken(user);
    appendLog(user.name, 'Signed In', 'Auth', `${user.email} signed in via JWT`);
    res.json({ token, user });
  });

  app.post('/api/auth/demo', (req, res) => {
    const role = req.body?.role === 'seller' ? 'seller' : 'super_admin';
    const rec = ACCOUNTS.find((a) => a.role === role) ?? ACCOUNTS[0];
    const user = toAuthUser(rec);
    const token = signToken(user);
    res.json({ token, user, demo: true });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body ?? {};
    if (!email || !String(email).includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    res.json({
      ok: true,
      message: `Password reset instructions sent to ${String(email).trim()}`,
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.user });
  });

  // Protected API routes
  app.get('/api/state', requireAuth, (_req, res) => {
    res.json(getDb());
  });

  app.post('/api/reset', requireAuth, (req: AuthedRequest, res) => {
    const fresh = resetDb();
    appendLog(req.user?.name ?? 'Admin', 'Demo Reset', 'Dashboard', 'Reset platform data to baseline seed');
    res.json(fresh);
  });

  // Users CRUD
  app.get('/api/users', requireAuth, (_req, res) => res.json(getDb().users));
  app.post('/api/users', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const newUser = {
      id: `USR-${String(db.users.length + 1).padStart(3, '0')}`,
      name: req.body.name || 'New User',
      email: req.body.email || `user${Date.now()}@heliouse.qa`,
      phone: req.body.phone || '+974 5500 0000',
      role: req.body.role || 'Customer',
      shopOrArea: req.body.shopOrArea || 'Doha',
      status: req.body.status || 'Active',
      joined: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    db.users.unshift(newUser);
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'User Created', 'Users', `Created ${newUser.name} (${newUser.role})`);
    res.status(201).json(newUser);
  });
  app.patch('/api/users/:id', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    db.users[idx] = { ...db.users[idx], ...req.body };
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'User Updated', 'Users', `Updated ${db.users[idx].name}`);
    res.json(db.users[idx]);
  });
  app.delete('/api/users/:id', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    db.users = db.users.filter((u) => u.id !== req.params.id);
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'User Deleted', 'Users', `Removed user ${req.params.id}`, true);
    res.json({ ok: true });
  });

  // Drivers CRUD
  app.get('/api/drivers', requireAuth, (_req, res) => res.json(getDb().drivers));
  app.post('/api/drivers', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const item = {
      id: `DRV-${101 + db.drivers.length}`,
      name: req.body.name || 'New Driver',
      phone: req.body.phone || '+974 6600 0000',
      email: req.body.email || `driver${Date.now()}@heliouse.qa`,
      vehicle: req.body.vehicle || 'Refrigerated Van',
      plate: req.body.plate || `QA-${Math.floor(10000 + Math.random() * 89999)}`,
      area: req.body.area || 'Doha Central',
      status: req.body.status || 'Active',
      rating: 4.8,
      deliveries: 0,
      documents: req.body.documents || 'Verified',
    };
    db.drivers.unshift(item);
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Driver Added', 'Drivers', `Added driver ${item.name}`);
    res.status(201).json(item);
  });
  app.patch('/api/drivers/:id', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.drivers.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Driver not found' });
    db.drivers[idx] = { ...db.drivers[idx], ...req.body };
    saveDb(db);
    res.json(db.drivers[idx]);
  });

  // Shops CRUD
  app.get('/api/shops', requireAuth, (_req, res) => res.json(getDb().shops));
  app.post('/api/shops', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const code = `SHP-QA-${String(db.shops.length + 1).padStart(3, '0')}`;
    const item = {
      id: code,
      code,
      name: req.body.name || 'New Heliouse Shop',
      owner: req.body.owner || 'Shop Manager',
      phone: req.body.phone || '+974 4400 0000',
      email: req.body.email || `shop${Date.now()}@heliouse.qa`,
      area: req.body.area || 'Doha Central',
      type: req.body.type || 'Partner Shop',
      status: req.body.status || 'Pending Approval',
      verification: req.body.verification || 'Pending',
      joined: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      rating: 4.7,
      ordersCount: 0,
      revenue: 0,
      online: true,
    };
    db.shops.unshift(item);
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Shop Added', 'Shops', `Added ${item.name}`);
    res.status(201).json(item);
  });
  app.patch('/api/shops/:id', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.shops.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Shop not found' });
    db.shops[idx] = { ...db.shops[idx], ...req.body };
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Shop Updated', 'Shops', `Updated ${db.shops[idx].name}`);
    res.json(db.shops[idx]);
  });

  // Items CRUD
  app.get('/api/items', requireAuth, (_req, res) => res.json(getDb().items));
  app.post('/api/items', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const stock = Number(req.body.stock ?? 30);
    const reorderLevel = Number(req.body.reorderLevel ?? 15);
    const status = stock === 0 ? 'Out of Stock' : stock <= reorderLevel ? 'Low Stock' : 'Active';
    const item = {
      id: `ITM-${String(db.items.length + 1).padStart(3, '0')}`,
      name: req.body.name || 'New Cut',
      sku: req.body.sku || `SKU-${Date.now().toString().slice(-5)}`,
      category: req.body.category || 'Poultry',
      subCategory: req.body.subCategory || 'Whole Chicken',
      unit: req.body.unit || '1 kg',
      price: Number(req.body.price ?? 35),
      cost: Number(req.body.cost ?? 24),
      stock,
      openingStock: stock,
      stockIn: 0,
      sold: 0,
      wastage: 0,
      reorderLevel,
      supplier: req.body.supplier || 'Qatar Poultry Farms',
      expiryDays: Number(req.body.expiryDays ?? 5),
      status: req.body.status || status,
    };
    db.items.unshift(item);
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Item Created', 'Items', `Added ${item.name} (${item.sku})`);
    res.status(201).json(item);
  });
  app.patch('/api/items/:id', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.items.findIndex((i) => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Item not found' });
    const updated = { ...db.items[idx], ...req.body };
    if (req.body.stock !== undefined && !req.body.status) {
      updated.status =
        updated.stock <= 0 ? 'Out of Stock' : updated.stock <= updated.reorderLevel ? 'Low Stock' : 'Active';
    }
    db.items[idx] = updated;
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Item Updated', 'Items', `Updated ${updated.name} (stock: ${updated.stock})`);
    res.json(updated);
  });

  // Orders CRUD
  app.get('/api/orders', requireAuth, (_req, res) => res.json(getDb().orders));
  app.post('/api/orders', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const nextNum = 1251 + db.orders.length - 10;
    const id = req.body.id || `ORD-${nextNum}`;
    const subtotal = Number(req.body.subtotal ?? 183);
    const deliveryFee = Number(req.body.deliveryFee ?? 12);
    const discount = Number(req.body.discount ?? 0);
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const order: Order = {
      id,
      customer: req.body.customer || 'Ahmed Khan',
      phone: req.body.phone || '+974 5512 3344',
      shop: req.body.shop || 'Al Rayyan Shop',
      itemsCount: Number(req.body.itemsCount ?? 4),
      itemsSummary: req.body.itemsSummary || '2x Chicken Whole, 2x Mutton Boneless',
      subtotal,
      deliveryFee,
      discount,
      amount: subtotal + deliveryFee - discount,
      payment: req.body.payment || 'Card',
      slot: req.body.slot || 'Afternoon',
      deliveryType: req.body.deliveryType || 'Home Delivery',
      address: req.body.address || 'Al Rayyan, Doha',
      driver: req.body.driver || 'Unassigned',
      status: (req.body.status as OrderStatus) || 'New',
      time: nowTime,
      notes: req.body.notes || 'Chilled cold-chain packaging.',
      timeline: [{ status: 'Order Placed', time: nowTime, note: 'Order created', completed: true }],
    };
    db.orders.unshift(order);
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Order Created', 'Orders', `Created ${order.id} for ${order.customer}`);
    res.status(201).json(order);
  });
  app.patch('/api/orders/:id', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Order not found' });
    const current = db.orders[idx];
    const nextStatus = req.body.status as OrderStatus | undefined;
    const timeline = [...current.timeline];
    if (nextStatus && nextStatus !== current.status) {
      timeline.push({
        status: nextStatus,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        note: req.body.timelineNote || `Updated to ${nextStatus}`,
        completed: true,
      });
    }
    db.orders[idx] = { ...current, ...req.body, timeline };
    saveDb(db);
    appendLog(req.user?.name ?? 'Admin', 'Order Updated', 'Orders', `${current.id} → ${db.orders[idx].status}`);
    res.json(db.orders[idx]);
  });

  // Categories
  app.get('/api/categories', requireAuth, (_req, res) => res.json(getDb().categories));
  app.post('/api/categories', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const cat = {
      id: `CAT-${String(db.categories.length + 1).padStart(2, '0')}`,
      name: req.body.name || 'New Category',
      visible: true,
      subcategories: Array.isArray(req.body.subcategories) ? req.body.subcategories : [],
    };
    db.categories.push(cat);
    saveDb(db);
    res.status(201).json(cat);
  });
  app.patch('/api/categories/:id', requireAuth, (req, res) => {
    const db = getDb();
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Category not found' });
    db.categories[idx] = { ...db.categories[idx], ...req.body };
    saveDb(db);
    res.json(db.categories[idx]);
  });

  // Banners
  app.get('/api/banners', requireAuth, (_req, res) => res.json(getDb().banners));
  app.post('/api/banners', requireAuth, (req, res) => {
    const db = getDb();
    const banner = {
      id: `BNR-${String(db.banners.length + 1).padStart(2, '0')}`,
      title: req.body.title || 'New Campaign Banner',
      subtitle: req.body.subtitle || 'Fresh Halal cuts delivered in 45 min',
      placement: req.body.placement || 'Home Hero',
      type: req.body.type || 'Seasonal',
      schedule: req.body.schedule || '07 Dec – 31 Dec 2026',
      status: req.body.status || 'Active',
      ctaText: req.body.ctaText || 'Shop Now',
      clicks: 0,
    };
    db.banners.unshift(banner);
    saveDb(db);
    res.status(201).json(banner);
  });
  app.patch('/api/banners/:id', requireAuth, (req, res) => {
    const db = getDb();
    const idx = db.banners.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Banner not found' });
    db.banners[idx] = { ...db.banners[idx], ...req.body };
    saveDb(db);
    res.json(db.banners[idx]);
  });

  // Coupons
  app.get('/api/coupons', requireAuth, (_req, res) => res.json(getDb().coupons));
  app.post('/api/coupons', requireAuth, (req, res) => {
    const db = getDb();
    const coupon = {
      id: `CPN-${String(db.coupons.length + 1).padStart(2, '0')}`,
      code: String(req.body.code || `HELIO${Math.floor(10 + Math.random() * 89)}`).toUpperCase(),
      name: req.body.name || 'Promo Coupon',
      type: req.body.type || 'Percentage',
      discount: req.body.discount || '10%',
      minOrder: Number(req.body.minOrder ?? 100),
      usage: 0,
      limit: Number(req.body.limit ?? 200),
      validUntil: req.body.validUntil || '31 Dec 2026',
      status: req.body.status || 'Active',
    };
    db.coupons.unshift(coupon);
    saveDb(db);
    res.status(201).json(coupon);
  });

  // Books & Accounts
  app.post('/api/books/quotations', requireAuth, (req, res) => {
    const db = getDb();
    const qt = {
      id: `QT-00${87 + db.quotations.length}`,
      customerOrShop: req.body.customerOrShop || 'Al Rayyan Shop',
      created: '07 Dec 2026',
      expiry: '21 Dec 2026',
      items: Number(req.body.items ?? 10),
      amount: Number(req.body.amount ?? 4500),
      status: req.body.status || 'Sent',
    };
    db.quotations.unshift(qt);
    saveDb(db);
    res.status(201).json(qt);
  });
  app.post('/api/books/invoices', requireAuth, (req, res) => {
    const db = getDb();
    const amount = Number(req.body.amount ?? 5200);
    const inv = {
      id: `INV-${2042 + db.invoices.length}`,
      customer: req.body.customer || 'Al Rayyan Shop',
      issueDate: '07 Dec 2026',
      dueDate: '21 Dec 2026',
      amount,
      paid: 0,
      balance: amount,
      status: req.body.status || 'Sent',
    };
    db.invoices.unshift(inv);
    saveDb(db);
    res.status(201).json(inv);
  });
  app.post('/api/books/purchases', requireAuth, (req, res) => {
    const db = getDb();
    const po = {
      id: `PO-${5522 + db.purchases.length}`,
      supplier: req.body.supplier || 'Qatar Poultry Farms',
      date: '07 Dec 2026',
      items: Number(req.body.items ?? 50),
      amount: Number(req.body.amount ?? 4800),
      payment: req.body.payment || 'Pending',
      receiving: req.body.receiving || 'Pending',
    };
    db.purchases.unshift(po);
    saveDb(db);
    res.status(201).json(po);
  });
  app.post('/api/books/expenses', requireAuth, (req, res) => {
    const db = getDb();
    const exp = {
      id: `EXP-${905 + db.expenses.length}`,
      category: req.body.category || 'Cold Chain',
      description: req.body.description || 'Chiller maintenance',
      date: '07 Dec 2026',
      amount: Number(req.body.amount ?? 1250),
      method: req.body.method || 'Corporate Card',
      status: req.body.status || 'Approved',
    };
    db.expenses.unshift(exp);
    saveDb(db);
    res.status(201).json(exp);
  });

  // Seller endpoints
  app.post('/api/seller/payouts', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const netPayout = Number(req.body.amount ?? 2500);
    const payout = {
      id: `PAY-${410 + db.payouts.length}`,
      period: '01 Dec – 07 Dec 2026',
      gross: Math.round(netPayout / 0.9),
      commission: Math.round(netPayout / 0.9) - netPayout,
      adjustments: 0,
      netPayout,
      status: 'Processing' as const,
      paymentDate: '12 Dec 2026',
    };
    db.payouts.unshift(payout);
    saveDb(db);
    appendLog(req.user?.name ?? 'Khalid', 'Payout Requested', 'Seller Payouts', `Requested QAR ${netPayout}`);
    res.status(201).json(payout);
  });

  app.patch('/api/seller/documents/:id', requireAuth, (req, res) => {
    const db = getDb();
    const idx = db.documents.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Document not found' });
    db.documents[idx] = { ...db.documents[idx], ...req.body };
    saveDb(db);
    res.json(db.documents[idx]);
  });

  app.put('/api/seller/operating-hours', requireAuth, (req, res) => {
    const db = getDb();
    if (Array.isArray(req.body.operatingHours)) {
      db.operatingHours = req.body.operatingHours;
      saveDb(db);
    }
    res.json(db.operatingHours);
  });

  app.patch('/api/seller/delivery-areas/:id', requireAuth, (req, res) => {
    const db = getDb();
    const idx = db.deliveryAreas.findIndex((a) => a.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Area not found' });
    db.deliveryAreas[idx] = { ...db.deliveryAreas[idx], ...req.body };
    saveDb(db);
    res.json(db.deliveryAreas[idx]);
  });

  app.put('/api/settings/account', requireAuth, (req, res) => {
    const db = getDb();
    db.accountSettings = { ...db.accountSettings, ...req.body };
    saveDb(db);
    res.json(db.accountSettings);
  });

  app.put('/api/settings/seller', requireAuth, (req, res) => {
    const db = getDb();
    db.sellerSettings = { ...db.sellerSettings, ...req.body };
    const mainShop = db.shops.find((s) => s.id === 'SHP-ALR-001');
    if (mainShop && req.body.shopOnline !== undefined) {
      mainShop.online = Boolean(req.body.shopOnline);
    }
    saveDb(db);
    res.json(db.sellerSettings);
  });

  // Static serving & SPA history fallback (when dist/ exists)
  const distPath = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath, { dotfiles: 'allow' }));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'), { dotfiles: 'allow' });
    });
  }

  return app;
}
