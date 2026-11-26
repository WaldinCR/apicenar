// Ejemplo de uso en un controlador:
//   const q = parseListQuery(req.query, { allowedSort: ['name', 'createdAt'] });
//   const filter = { ...buildSearch(q.search, ['name']), commerce: req.user.id };
//   const [items, total] = await Promise.all([
//     Model.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
//     Model.countDocuments(filter),
//   ]);
//   res.json(paginatedResponse(items, total, q));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseListQuery(query, { allowedSort = [], defaultSort = 'createdAt' } = {}) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(query.pageSize, 10) || 10, 1), 100);
  const sortBy = allowedSort.includes(query.sortBy) ? query.sortBy : defaultSort;
  const direction = String(query.sortDirection || '').toLowerCase() === 'asc' ? 1 : -1;
  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    limit: pageSize,
    sort: { [sortBy]: direction },
    search: String(query.search || '').trim(),
  };
}

const buildSearch = (search, fields) =>
  search ? { $or: fields.map((f) => ({ [f]: { $regex: escapeRegex(search), $options: 'i' } })) } : {};

const paginatedResponse = (items, total, { page, pageSize }) => ({
  items,
  page,
  pageSize,
  totalItems: total,
  totalPages: Math.ceil(total / pageSize),
});

module.exports = { parseListQuery, buildSearch, paginatedResponse };