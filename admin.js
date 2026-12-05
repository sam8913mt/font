"use strict";

const SUPABASE_URL = "https://dtdixxwptzapevsgcgis.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lx6_kecnmOX9MGmNGELy0g_RUVBNya3";
const ADMIN_USERNAME = "mohammadsam";
const ADMIN_EMAIL = "mhmdsammtyy466@gmail.com";
const SESSION_KEY = "esmnegar-admin-session";

const loginPanel = document.getElementById("loginPanel");
const logsPanel = document.getElementById("logsPanel");
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const loginMessage = document.getElementById("loginMessage");
const logsMessage = document.getElementById("logsMessage");
const logsBody = document.getElementById("logsBody");
const logCount = document.getElementById("logCount");

function setMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch (error) {
    return null;
  }
}

function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600)
  }));
}

async function authRequest(path, payload) {
  const response = await fetch(SUPABASE_URL + "/auth/v1/" + path, {
    method: "POST",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.msg || result.message || result.error_description || "ورود ناموفق بود.");
  return result;
}

async function currentAccessToken() {
  const session = readSession();
  if (!session) return null;
  if (session.expires_at > Math.floor(Date.now() / 1000) + 30) return session.access_token;
  if (!session.refresh_token) return null;
  try {
    const refreshed = await authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token });
    saveSession(refreshed);
    return refreshed.access_token;
  } catch (error) {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

async function loadLogs() {
  const accessToken = await currentAccessToken();
  if (!accessToken) {
    logsPanel.hidden = true;
    loginPanel.hidden = false;
    sessionStorage.removeItem(SESSION_KEY);
    return;
  }
  setMessage(logsMessage, "در حال دریافت گزارش‌ها…");
  const response = await fetch(SUPABASE_URL + "/rest/v1/name_logs?select=id,name,style_name,created_at&order=created_at.desc&limit=500", {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: "Bearer " + accessToken
    }
  });
  const rows = await response.json().catch(() => []);
  if (!response.ok) {
    if (response.status === 401) {
      sessionStorage.removeItem(SESSION_KEY);
      logsPanel.hidden = true;
      loginPanel.hidden = false;
    }
    throw new Error("دریافت گزارش‌ها انجام نشد. تنظیم RLS و جدول را بررسی کن.");
  }

  logsBody.replaceChildren();
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    const nameCell = document.createElement("td");
    const styleCell = document.createElement("td");
    const dateCell = document.createElement("td");
    nameCell.textContent = row.name;
    nameCell.dir = "auto";
    styleCell.textContent = row.style_name;
    dateCell.textContent = new Date(row.created_at).toLocaleString("fa-IR");
    tr.append(nameCell, styleCell, dateCell);
    logsBody.append(tr);
  });
  logCount.textContent = new Intl.NumberFormat("fa-IR").format(rows.length) + " مورد";
  setMessage(logsMessage, rows.length ? "" : "هنوز موردی ثبت نشده است.");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();
  if (username !== ADMIN_USERNAME) {
    setMessage(loginMessage, "نام کاربری یا رمز عبور درست نیست.", true);
    return;
  }
  setMessage(loginMessage, "در حال ورود…");
  try {
    const session = await authRequest("token?grant_type=password", {
      email: ADMIN_EMAIL,
      password: passwordInput.value
    });
    passwordInput.value = "";
    saveSession(session);
    loginPanel.hidden = true;
    logsPanel.hidden = false;
    setMessage(loginMessage, "");
    await loadLogs();
  } catch (error) {
    setMessage(loginMessage, "ورود انجام نشد؛ حساب ادمین Supabase را بررسی کن.", true);
  } finally {
    passwordInput.value = "";
  }
});

document.getElementById("refreshButton").addEventListener("click", () => {
  loadLogs().catch((error) => setMessage(logsMessage, error.message, true));
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  const accessToken = await currentAccessToken();
  if (accessToken) {
    fetch(SUPABASE_URL + "/auth/v1/logout", {
      method: "POST",
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + accessToken }
    }).catch(() => {});
  }
  sessionStorage.removeItem(SESSION_KEY);
  logsPanel.hidden = true;
  loginPanel.hidden = false;
});

const initialSession = readSession();
if (initialSession) {
  loginPanel.hidden = true;
  logsPanel.hidden = false;
  loadLogs().catch((error) => setMessage(logsMessage, error.message, true));
}
