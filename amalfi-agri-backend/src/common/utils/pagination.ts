export const toPagination = (page = 1, pageSize = 20) => ({
  skip: (Number(page) - 1) * Number(pageSize),
  take: Number(pageSize),
  page: Number(page),
  pageSize: Number(pageSize),
});
