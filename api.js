import axios from "axios";

const BASE = "https://md-api.up.railway.app"; // your deployed URL

export const fetchVix        = () => axios.get(`${BASE}/vix`).then(r => r.data);
export const fetchFearGreed  = () => axios.get(`${BASE}/fear-greed`).then(r => r.data);
export const fetchNews       = () => axios.get(`${BASE}/news`).then(r => r.data);