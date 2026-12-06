const Commerce = require('../models/Commerce');
const Favorite = require('../models/Favorite');
const AppError = require('../utils/AppError');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');
const { getActiveCommerceUserIds, findActiveCommerce } = require('../services/commerce.service');
const { getCatalog } = require('../services/catalog.service');

const view = (c, isFavorite) => ({
  id: c.id || String(c._id),
  name: c.name,
  logo: c.logo,
  phone: c.phone,
  openingTime: c.openingTime,
  closingTime: c.closingTime,
  commerceTypeId: c.commerceType,
  isFavorite,
});

// GET /api/commerce?commerceTypeId=&search=&page=&pageSize=&sortBy=&sortDirection=
const list = async (req, res) => {
  const q = parseListQuery(req.query, { allowedSort: ['name', 'createdAt'], defaultSort: 'name' });
  if (!req.query.sortBy && !req.query.sortDirection) q.sort = { name: 1 };

  const filter = { user: { $in: await getActiveCommerceUserIds() }, ...buildSearch(q.search, ['name']) };
  if (req.query.commerceTypeId) filter.commerceType = req.query.commerceTypeId;

  const [commerces, total] = await Promise.all([
    Commerce.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
    Commerce.countDocuments(filter),
  ]);

  const favIds = new Set(
    (await Favorite.find({ client: req.user.id, commerce: { $in: commerces.map((c) => c._id) } }).lean()).map((f) => String(f.commerce))
  );
  res.json(paginatedResponse(commerces.map((c) => view(c, favIds.has(c.id))), total, q));
};

// GET /api/commerce/:id/catalog
const catalog = async (req, res) => {
  const commerce = await findActiveCommerce(req.params.id);
  if (!commerce) throw new AppError(404, 'Commerce not found');

  const [categories, favorite] = await Promise.all([
    getCatalog(commerce._id),
    Favorite.exists({ client: req.user.id, commerce: commerce._id }),
  ]);
  res.json({ commerce: view(commerce, Boolean(favorite)), categories });
};

module.exports = { list, catalog };
