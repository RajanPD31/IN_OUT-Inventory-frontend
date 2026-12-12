import api from "./client";

const clean = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== undefined && value !== null)
  );

export const listMaterials = async (params, signal) => {
  const { data } = await api.get("/api/materials", { params: clean(params), signal });
  return data;
};

// Counts and qty totals per IN/OUT, plus rows dated `today` (local date).
export const getMaterialStats = async (today) => {
  const { data } = await api.get("/api/materials/stats", { params: { today } });
  return data.data;
};

export const createMaterial = async (record) => {
  const { data } = await api.post("/api/materials", record);
  return data;
};

export const updateMaterial = async (id, record) => {
  const { data } = await api.put(`/api/materials/${id}`, record);
  return data;
};

export const deleteMaterial = async (id) => {
  const { data } = await api.delete(`/api/materials/${id}`);
  return data;
};

// Fetches every record matching the filters, 100 at a time (the API maximum).
export const fetchAllMaterials = async (params) => {
  const rows = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await listMaterials({ ...params, page, limit: 100 });
    rows.push(...result.data);
    hasNextPage = result.pagination.hasNextPage;
    page += 1;
  }

  return rows;
};
