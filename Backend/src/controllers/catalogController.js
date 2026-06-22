const { pool } = require('../config/db');

// ── Row → API shapes ──────────────────────────────────────────────────────────
// Public service shape mirrors the original frontend catalog item (id = slug).
const shapeServicePublic = (r) => ({
  id: r.slug,
  type: r.type,
  title: r.title,
  titleLines: r.title_lines,
  image: r.image_url,
  showHazardIcon: Boolean(r.show_hazard_icon),
  tagline: r.tagline,
  duration: r.duration,
  format: r.format,
  level: r.level,
  certificate: r.certificate,
  language: r.language,
  targetAudience: r.target_audience,
  deliveryModes: r.delivery_modes || [],
  keyPoints: r.key_points || [],
  overview: r.overview || [],
  objectives: r.objectives || [],
  modules: r.modules || [],
  includes: r.includes || [],
});

// Admin service shape adds management metadata.
const shapeServiceAdmin = (r) => ({
  ...shapeServicePublic(r),
  dbId: r.id,
  slug: r.slug,
  isActive: Boolean(r.is_active),
  sortOrder: r.sort_order,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const shapePpePublic = (r) => ({
  id: r.slug,
  image: r.image_url,
  category: r.category,
  name: r.name,
  subtitle: r.subtitle,
  standard: r.standard,
  description: r.description,
  specs: r.specs || [],
  inStock: Boolean(r.in_stock),
  featured: Boolean(r.featured),
});

const shapePpeAdmin = (r) => ({
  ...shapePpePublic(r),
  dbId: r.id,
  slug: r.slug,
  isActive: Boolean(r.is_active),
  sortOrder: r.sort_order,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const SERVICE_COLUMNS = `
  id, slug, type, title, title_lines, image_url, show_hazard_icon, tagline, duration, format, level,
  certificate, language, target_audience, delivery_modes, key_points, overview, objectives, modules,
  includes, is_active, sort_order, created_at, updated_at`;

const PPE_COLUMNS = `
  id, slug, category, name, subtitle, standard, description, image_url, specs, featured, in_stock,
  is_active, sort_order, created_at, updated_at`;

const clean = (v) => (typeof v === 'string' ? v.trim() : v);
const asJson = (v, fallback) => JSON.stringify(v ?? fallback);
const arr = (v) => (Array.isArray(v) ? v : []);

// Maps an API body field → { col, fn } for building partial (PATCH) updates that
// only touch the keys the caller actually sent, leaving every other column intact.
const SERVICE_FIELD_MAP = {
  title: { col: 'title', fn: (v) => clean(v) },
  titleLines: { col: 'title_lines', fn: (v) => (arr(v).length ? asJson(arr(v)) : null) },
  image: { col: 'image_url', fn: (v) => clean(v) || null },
  showHazardIcon: { col: 'show_hazard_icon', fn: (v) => (v ? 1 : 0) },
  tagline: { col: 'tagline', fn: (v) => clean(v) || null },
  duration: { col: 'duration', fn: (v) => clean(v) || null },
  format: { col: 'format', fn: (v) => clean(v) || null },
  level: { col: 'level', fn: (v) => clean(v) || null },
  certificate: { col: 'certificate', fn: (v) => clean(v) || null },
  language: { col: 'language', fn: (v) => clean(v) || null },
  targetAudience: { col: 'target_audience', fn: (v) => clean(v) || null },
  deliveryModes: { col: 'delivery_modes', fn: (v) => asJson(arr(v), []) },
  keyPoints: { col: 'key_points', fn: (v) => asJson(arr(v), []) },
  overview: { col: 'overview', fn: (v) => asJson(arr(v), []) },
  objectives: { col: 'objectives', fn: (v) => asJson(arr(v), []) },
  modules: { col: 'modules', fn: (v) => asJson(arr(v), []) },
  includes: { col: 'includes', fn: (v) => asJson(arr(v), []) },
  isActive: { col: 'is_active', fn: (v) => (v === false ? 0 : 1) },
  sortOrder: { col: 'sort_order', fn: (v) => Number(v) || 0 },
};

const PPE_FIELD_MAP = {
  category: { col: 'category', fn: (v) => clean(v) || null },
  name: { col: 'name', fn: (v) => clean(v) },
  subtitle: { col: 'subtitle', fn: (v) => clean(v) || null },
  standard: { col: 'standard', fn: (v) => clean(v) || null },
  description: { col: 'description', fn: (v) => clean(v) || null },
  image: { col: 'image_url', fn: (v) => clean(v) || null },
  specs: { col: 'specs', fn: (v) => asJson(arr(v), []) },
  featured: { col: 'featured', fn: (v) => (v ? 1 : 0) },
  inStock: { col: 'in_stock', fn: (v) => (v === false ? 0 : 1) },
  sortOrder: { col: 'sort_order', fn: (v) => Number(v) || 0 },
};

// Build a partial SET clause + params from only the body keys present in `map`.
const buildPartialUpdate = (map, body) => {
  const cols = [];
  const params = [];
  for (const [key, { col, fn }] of Object.entries(map)) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      cols.push(`${col} = ?`);
      params.push(fn(body[key]));
    }
  }
  return { setClause: cols.join(', '), params };
};

// ── Public reads ──────────────────────────────────────────────────────────────
const listPublicServices = async (req, res, next) => {
  try {
    const params = [];
    let where = 'WHERE is_active = 1';
    if (req.query.type === 'training' || req.query.type === 'consulting') {
      where += ' AND type = ?';
      params.push(req.query.type);
    }
    const [rows] = await pool.query(
      `SELECT ${SERVICE_COLUMNS} FROM catalog_services ${where} ORDER BY sort_order ASC, title ASC`,
      params
    );
    return res.json({ success: true, services: rows.map(shapeServicePublic) });
  } catch (error) {
    return next(error);
  }
};

const listPublicPpe = async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${PPE_COLUMNS} FROM ppe_products WHERE is_active = 1 ORDER BY sort_order ASC, name ASC`
    );
    return res.json({ success: true, products: rows.map(shapePpePublic) });
  } catch (error) {
    return next(error);
  }
};

// ── Admin: services CRUD ────────────────────────────────────────────────────────
const listAdminServices = async (req, res, next) => {
  try {
    const params = [];
    let where = '';
    if (req.query.type === 'training' || req.query.type === 'consulting') {
      where = 'WHERE type = ?';
      params.push(req.query.type);
    }
    const [rows] = await pool.query(
      `SELECT ${SERVICE_COLUMNS} FROM catalog_services ${where} ORDER BY type ASC, sort_order ASC, title ASC`,
      params
    );
    return res.json({ success: true, services: rows.map(shapeServiceAdmin) });
  } catch (error) {
    return next(error);
  }
};

const getAdminService = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`SELECT ${SERVICE_COLUMNS} FROM catalog_services WHERE id = ? LIMIT 1`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Service not found' });
    return res.json({ success: true, service: shapeServiceAdmin(rows[0]) });
  } catch (error) {
    return next(error);
  }
};

const serviceValues = (b) => [
  clean(b.title),
  b.titleLines && arr(b.titleLines).length ? asJson(arr(b.titleLines)) : null,
  clean(b.image) || null,
  b.showHazardIcon ? 1 : 0,
  clean(b.tagline) || null,
  clean(b.duration) || null,
  clean(b.format) || null,
  clean(b.level) || null,
  clean(b.certificate) || null,
  clean(b.language) || null,
  clean(b.targetAudience) || null,
  asJson(arr(b.deliveryModes), []),
  asJson(arr(b.keyPoints), []),
  asJson(arr(b.overview), []),
  asJson(arr(b.objectives), []),
  asJson(arr(b.modules), []),
  asJson(arr(b.includes), []),
  b.isActive === false ? 0 : 1,
  Number(b.sortOrder) || 0,
];

const createService = async (req, res, next) => {
  try {
    const slug = clean(req.body.slug);
    const title = clean(req.body.title);
    const type = req.body.type;
    if (!slug || !title || !['training', 'consulting'].includes(type)) {
      return res.status(400).json({ success: false, message: 'slug, title and a valid type are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO catalog_services
        (slug, type, title, title_lines, image_url, show_hazard_icon, tagline, duration, format, level,
         certificate, language, target_audience, delivery_modes, key_points, overview, objectives, modules,
         includes, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [slug, type, ...serviceValues(req.body)]
    );
    const [rows] = await pool.query(`SELECT ${SERVICE_COLUMNS} FROM catalog_services WHERE id = ?`, [result.insertId]);
    return res.status(201).json({ success: true, service: shapeServiceAdmin(rows[0]) });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A service with that slug already exists' });
    }
    return next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    if (req.body.title !== undefined && !clean(req.body.title)) {
      return res.status(400).json({ success: false, message: 'Title cannot be empty' });
    }
    const { setClause, params } = buildPartialUpdate(SERVICE_FIELD_MAP, req.body);
    if (!setClause) {
      return res.status(400).json({ success: false, message: 'No updatable fields provided' });
    }
    const [result] = await pool.query(`UPDATE catalog_services SET ${setClause} WHERE id = ?`, [
      ...params,
      req.params.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Service not found' });
    const [rows] = await pool.query(`SELECT ${SERVICE_COLUMNS} FROM catalog_services WHERE id = ?`, [req.params.id]);
    return res.json({ success: true, service: shapeServiceAdmin(rows[0]) });
  } catch (error) {
    return next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM catalog_services WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Service not found' });
    return res.json({ success: true, message: 'Service deleted' });
  } catch (error) {
    return next(error);
  }
};

// ── Admin: PPE CRUD ─────────────────────────────────────────────────────────────
const listAdminPpe = async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`SELECT ${PPE_COLUMNS} FROM ppe_products ORDER BY sort_order ASC, name ASC`);
    return res.json({ success: true, products: rows.map(shapePpeAdmin) });
  } catch (error) {
    return next(error);
  }
};

const ppeValues = (b) => [
  clean(b.category) || null,
  clean(b.name),
  clean(b.subtitle) || null,
  clean(b.standard) || null,
  clean(b.description) || null,
  clean(b.image) || null,
  asJson(arr(b.specs), []),
  b.featured ? 1 : 0,
  b.inStock === false ? 0 : 1,
  Number(b.sortOrder) || 0,
];

const createPpeProduct = async (req, res, next) => {
  try {
    const slug = clean(req.body.slug);
    const name = clean(req.body.name);
    if (!slug || !name) {
      return res.status(400).json({ success: false, message: 'slug and name are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO ppe_products
        (slug, category, name, subtitle, standard, description, image_url, specs, featured, in_stock, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [slug, ...ppeValues(req.body)]
    );
    const [rows] = await pool.query(`SELECT ${PPE_COLUMNS} FROM ppe_products WHERE id = ?`, [result.insertId]);
    return res.status(201).json({ success: true, product: shapePpeAdmin(rows[0]) });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A product with that slug already exists' });
    }
    return next(error);
  }
};

const updatePpeProduct = async (req, res, next) => {
  try {
    if (req.body.name !== undefined && !clean(req.body.name)) {
      return res.status(400).json({ success: false, message: 'Name cannot be empty' });
    }
    const { setClause, params } = buildPartialUpdate(PPE_FIELD_MAP, req.body);
    if (!setClause) {
      return res.status(400).json({ success: false, message: 'No updatable fields provided' });
    }
    const [result] = await pool.query(`UPDATE ppe_products SET ${setClause} WHERE id = ?`, [
      ...params,
      req.params.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Product not found' });
    const [rows] = await pool.query(`SELECT ${PPE_COLUMNS} FROM ppe_products WHERE id = ?`, [req.params.id]);
    return res.json({ success: true, product: shapePpeAdmin(rows[0]) });
  } catch (error) {
    return next(error);
  }
};

const deletePpeProduct = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM ppe_products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Product not found' });
    return res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listPublicServices,
  listPublicPpe,
  listAdminServices,
  getAdminService,
  createService,
  updateService,
  deleteService,
  listAdminPpe,
  createPpeProduct,
  updatePpeProduct,
  deletePpeProduct,
};
