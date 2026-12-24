import axios from "axios";

const tenantBase = import.meta.env.VITE_TENANT_API_BASE || "http://localhost:8001";
const controlBase = import.meta.env.VITE_CONTROL_API_BASE || "http://localhost:8000";

const api = axios.create({ baseURL: tenantBase });
const controlApi = axios.create({ baseURL: controlBase });

export const fetchStats = (slug) =>
  api.get("/api/stats/", { headers: { "X-Tenant-Slug": slug } }).then((r) => r.data);

export const fetchIndustries = (slug) =>
  api.get("/api/industries/", { headers: { "X-Tenant-Slug": slug } }).then((r) => r.data);

export const fetchYears = (slug) =>
  api.get("/api/years/", { headers: { "X-Tenant-Slug": slug } }).then((r) => r.data);

export const fetchAlumni = (slug, params) =>
  api.get("/api/alumni/", { params, headers: { "X-Tenant-Slug": slug } }).then((r) => r.data);

export const fetchAlumniDetail = (slug, id) =>
  api.get(`/api/alumni/${id}/`, { headers: { "X-Tenant-Slug": slug } }).then((r) => r.data);

export const fetchMapPoints = (slug) =>
  api.get("/api/map/", { headers: { "X-Tenant-Slug": slug } }).then((r) => r.data);

export const fetchBranding = (slug) =>
  controlApi.get(`/api/public/${slug}/branding/`).then((r) => r.data);