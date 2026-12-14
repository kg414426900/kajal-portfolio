/**
 * ============================================================================
 * KAJAL GUPTA PORTFOLIO — NODE.JS BACKEND SERVER (Zero External Dependencies)
 * ============================================================================
 * Serves static portfolio files + protected REST API:
 *   Public:
 *     GET  /api/health
 *     GET  /api/portfolio-status
 *     GET  /api/resume
 *     POST /api/contact
 *   Auth:
 *     GET  /api/auth/status
 *     POST /api/auth/setup   (one-time only when no owner password exists)
 *     POST /api/auth/login
 *     POST /api/auth/logout
 *   Owner-Only (requires valid HttpOnly HMAC-signed session cookie):
 *     POST   /api/owner/resume
 *     DELETE /api/owner/resume
 *     POST   /api/owner/photo
 *     GET    /api/owner/messages
 *     DELETE /api/owner/messages?id=...
 */

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");

const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(__dirname, "data");
const RESUME_DIR = path.join(ROOT_DIR, "assets", "resume");
const IMAGES_DIR = path.join(ROOT_DIR, "assets", "images");
const AUDIO_DIR = path.join(ROOT_DIR, "assets", "audio");

const CONFIG_FILE = path.join(DATA_DIR, "owner-config.json");
const RESUME_META_FILE = path.join(DATA_DIR, "resume-meta.json");
const PHOTO_META_FILE = path.join(DATA_DIR, "photo-meta.json");
const VOICE_META_FILE = path.join(DATA_DIR, "voice-meta.json");
const CUSTOM_ITEMS_FILE = path.join(DATA_DIR, "custom-items.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

const SESSION_COOKIE_NAME = "kajal_owner_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB binary limit

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "audio/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

const loginAttempts = new Map();

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(RESUME_DIR, { recursive: true });
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf8");
}

function hashPassword(password, saltHex) {
  return crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 64).toString("hex");
}

function getOrInitOwnerConfig() {
  ensureDirectories();
  let config = readJson(CONFIG_FILE, null);
  if (!config || !config.sessionSecret) {
    config = {
      sessionSecret: crypto.randomBytes(32).toString("hex"),
      passwordSalt: null,
      passwordHash: null,
      createdAt: new Date().toISOString(),
    };
    writeJson(CONFIG_FILE, config);
  }

  if (process.env.PORTFOLIO_OWNER_PASSWORD && !config.passwordHash) {
    const salt = crypto.randomBytes(16).toString("hex");
    config.passwordSalt = salt;
    config.passwordHash = hashPassword(process.env.PORTFOLIO_OWNER_PASSWORD, salt);
    writeJson(CONFIG_FILE, config);
  }

  return config;
}

function verifyPassword(password, config) {
  if (!config.passwordSalt || !config.passwordHash) return false;
  const derived = Buffer.from(hashPassword(password, config.passwordSalt), "hex");
  const expected = Buffer.from(config.passwordHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(payloadObj, secret) {
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  return `${payloadB64}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (!data || data.role !== "owner" || typeof data.exp !== "number" || Date.now() > data.exp) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const map = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  }
  return map;
}

function isOwnerAuthenticated(req, config) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  return Boolean(verifyToken(token, config.sessionSecret));
}

function setSessionCookie(res, config) {
  const token = signToken(
    { role: "owner", exp: Date.now() + SESSION_TTL_SECONDS * 1000 },
    config.sessionSecret
  );
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}`
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0`
  );
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error("Payload too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { statusCode: 400 }));
      }
    });
    req.on("error", () => {
      reject(Object.assign(new Error("Request read error"), { statusCode: 400 }));
    });
  });
}

function getActiveResumeInfo() {
  const meta = readJson(RESUME_META_FILE, null);
  if (meta && meta.storedFile) {
    const filePath = path.join(RESUME_DIR, path.basename(meta.storedFile));
    if (fs.existsSync(filePath)) {
      return {
        available: true,
        filePath,
        fileName: meta.fileName || "Kajal-Gupta-Resume.pdf",
        updatedAt: meta.updatedAt || null,
      };
    }
  }
  return { available: false, filePath: null, fileName: "Kajal-Gupta-Resume.pdf", updatedAt: null };
}

function getActivePhotoInfo() {
  const meta = readJson(PHOTO_META_FILE, null);
  if (meta && meta.storedFile) {
    const rel = `assets/images/${path.basename(meta.storedFile)}`;
    const full = path.join(IMAGES_DIR, path.basename(meta.storedFile));
    if (fs.existsSync(full)) {
      const ver = meta.updatedAt ? encodeURIComponent(meta.updatedAt) : "1";
      return `${rel}?v=${ver}`;
    }
  }
  return "assets/images/profile-photo.jpg";
}

const ALLOWED_VOICE_KEYS = new Set([
  "greeting",
  "slide-1",
  "slide-2",
  "slide-3",
  "slide-4",
  "slide-5",
  "slide-6",
  "slide-7",
  "slide-8",
]);

function normalizeVoiceKey(key) {
  const clean = String(key || "slide-1").trim().toLowerCase();
  return ALLOWED_VOICE_KEYS.has(clean) ? clean : "slide-1";
}

function getVoiceTracksMap() {
  const meta = readJson(VOICE_META_FILE, null);
  const result = {};
  if (!meta) return result;

  // Backward-compatible migration if single-track meta existed
  if (meta.storedFile && !meta.tracks) {
    const filePath = path.join(AUDIO_DIR, path.basename(meta.storedFile));
    if (fs.existsSync(filePath)) {
      result["slide-1"] = {
        storedFile: path.basename(meta.storedFile),
        mimeType: meta.mimeType || "audio/webm",
        updatedAt: meta.updatedAt || "1",
      };
    }
    return result;
  }

  const tracks = meta.tracks || {};
  for (const [key, entry] of Object.entries(tracks)) {
    if (!ALLOWED_VOICE_KEYS.has(key) || !entry || !entry.storedFile) continue;
    const filePath = path.join(AUDIO_DIR, path.basename(entry.storedFile));
    if (fs.existsSync(filePath)) {
      result[key] = {
        storedFile: path.basename(entry.storedFile),
        mimeType: entry.mimeType || "audio/webm",
        updatedAt: entry.updatedAt || "1",
      };
    }
  }
  return result;
}

function getActiveVoiceInfo(key = "slide-1") {
  const safeKey = normalizeVoiceKey(key);
  const tracks = getVoiceTracksMap();
  const entry = tracks[safeKey] || (safeKey === "slide-1" ? tracks.greeting : null);
  if (entry) {
    return {
      available: true,
      filePath: path.join(AUDIO_DIR, entry.storedFile),
      mimeType: entry.mimeType,
      updatedAt: entry.updatedAt,
    };
  }
  return { available: false, filePath: null, mimeType: null, updatedAt: null };
}

function detectAudioExtension(buffer, mimeHint = "", nameHint = "") {
  if (buffer.length < 4) return null;
  // WebM / EBML: 1A 45 DF A3
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return { ext: ".webm", mime: "audio/webm" };
  }
  // WAV: RIFF....WAVE
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    return { ext: ".wav", mime: "audio/wav" };
  }
  // OGG: OggS
  if (buffer.subarray(0, 4).toString("ascii") === "OggS") {
    return { ext: ".ogg", mime: "audio/ogg" };
  }
  // MP3: ID3 or frame sync FF FB / FF F3 / FF F2
  if (
    buffer.subarray(0, 3).toString("ascii") === "ID3" ||
    (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
  ) {
    return { ext: ".mp3", mime: "audio/mpeg" };
  }
  // MP4 / M4A: ....ftyp
  if (buffer.length >= 8 && buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    return { ext: ".m4a", mime: "audio/mp4" };
  }
  const lower = `${mimeHint} ${nameHint}`.toLowerCase();
  if (lower.includes("webm")) return { ext: ".webm", mime: "audio/webm" };
  return null;
}

function detectImageExtension(buffer) {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return ".jpg";
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return ".png";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return ".webp";
  }
  return null;
}

function isValidPdf(buffer) {
  return buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

function decodeBase64Payload(base64Input) {
  if (!base64Input || typeof base64Input !== "string") return null;
  const commaIdx = base64Input.indexOf(",");
  const rawB64 = commaIdx !== -1 ? base64Input.slice(commaIdx + 1) : base64Input;
  const buf = Buffer.from(rawB64.trim(), "base64");
  if (!buf.length || buf.length > MAX_UPLOAD_BYTES) return null;
  return buf;
}

function serveStaticFile(req, res, pathname) {
  let reqPath = pathname === "/" ? "/index.html" : pathname;
  try {
    reqPath = decodeURIComponent(reqPath);
  } catch {
    res.writeHead(400);
    return res.end("Bad request");
  }

  // Block hidden files and backend server files from static HTTP access
  const normalized = path.posix.normalize(reqPath).replace(/^\/+/, "");
  if (
    !normalized ||
    normalized.startsWith("server") ||
    normalized.split("/").some((seg) => seg.startsWith("."))
  ) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  const filePath = path.resolve(ROOT_DIR, normalized);
  if (!filePath.startsWith(ROOT_DIR + path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("Not found");
  }

  const ext = path.extname(filePath).toLowerCase();
  const stat = fs.statSync(filePath);
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  if (req.headers.range && ext === ".mp4") {
    const [startStr, endStr] = req.headers.range.replace(/bytes=/, "").split("-");
    const start = Math.max(0, parseInt(startStr, 10) || 0);
    const end = endStr ? Math.min(stat.size - 1, parseInt(endStr, 10)) : stat.size - 1;
    if (start > end || start >= stat.size) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
    });
    return fs.createReadStream(filePath, { start, end }).pipe(res);
  }

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": stat.size,
    "Accept-Ranges": "bytes",
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
  const pathname = urlObj.pathname;
  const method = (req.method || "GET").toUpperCase();
  const config = getOrInitOwnerConfig();

  try {
    // 1. Public Health & Portfolio Status
    if (method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, {
        ok: true,
        backend: "kajal-portfolio-node",
        timestamp: new Date().toISOString(),
      });
    }

    if (method === "GET" && pathname === "/api/portfolio-status") {
      const resumeInfo = getActiveResumeInfo();
      const tracks = getVoiceTracksMap();
      const voiceTracks = {};
      for (const [k, v] of Object.entries(tracks)) {
        voiceTracks[k] = `/api/voice?key=${encodeURIComponent(k)}&v=${encodeURIComponent(v.updatedAt || "1")}`;
      }
      const primaryVoice = voiceTracks["slide-1"] || voiceTracks.greeting || "";
      const customItems = readJson(CUSTOM_ITEMS_FILE, { certificates: [], projects: [] });
      return sendJson(res, 200, {
        backendConnected: true,
        resumeAvailable: resumeInfo.available,
        resumeUrl: resumeInfo.available ? "/api/resume" : "",
        resumeFileName: resumeInfo.fileName,
        resumeUpdatedAt: resumeInfo.updatedAt,
        profilePhotoUrl: getActivePhotoInfo(),
        voiceAvailable: Boolean(primaryVoice || Object.keys(voiceTracks).length > 0),
        voiceUrl: primaryVoice,
        voiceTracks,
        customCertificates: Array.isArray(customItems.certificates) ? customItems.certificates : [],
        customProjects: Array.isArray(customItems.projects) ? customItems.projects : [],
      });
    }

    if (method === "GET" && pathname === "/api/voice") {
      const key = urlObj.searchParams.get("key") || "slide-1";
      const voiceInfo = getActiveVoiceInfo(key);
      if (!voiceInfo.available) {
        return sendJson(res, 404, { error: "Owner voice recording not found for this slide." });
      }
      const stat = fs.statSync(voiceInfo.filePath);
      res.writeHead(200, {
        "Content-Type": voiceInfo.mimeType,
        "Content-Length": stat.size,
        "Cache-Control": "no-store",
      });
      return fs.createReadStream(voiceInfo.filePath).pipe(res);
    }

    // 2. Public Read-Only Resume Stream
    if (method === "GET" && pathname === "/api/resume") {
      const resumeInfo = getActiveResumeInfo();
      if (!resumeInfo.available) {
        return sendJson(res, 404, { error: "Resume PDF has not been uploaded by the owner yet." });
      }
      const stat = fs.statSync(resumeInfo.filePath);
      const safeName = resumeInfo.fileName.replace(/["\\/\r\n]/g, "");
      const disposition = urlObj.searchParams.get("download") === "1" ? "attachment" : "inline";
      res.writeHead(200, {
        "Content-Type": "application/pdf",
        "Content-Length": stat.size,
        "Content-Disposition": `${disposition}; filename="${safeName || "Kajal-Gupta-Resume.pdf"}"`,
        "Cache-Control": "no-store",
      });
      return fs.createReadStream(resumeInfo.filePath).pipe(res);
    }

    // 3. Public Contact Form Submission
    if (method === "POST" && pathname === "/api/contact") {
      const body = await readJsonBody(req, 32 * 1024);
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim();
      const subject = String(body.subject || "").trim();
      const message = String(body.message || "").trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (name.length < 2 || !emailValid || subject.length < 3 || message.length < 10) {
        return sendJson(res, 400, {
          error: "Please enter a valid name, email, subject, and message (10+ characters).",
        });
      }

      const existing = readJson(MESSAGES_FILE, []);
      const entry = {
        id: crypto.randomUUID(),
        name,
        email,
        subject,
        message,
        createdAt: new Date().toISOString(),
      };
      existing.unshift(entry);
      writeJson(MESSAGES_FILE, existing);

      return sendJson(res, 201, {
        ok: true,
        message: "Thank you! Your message has been sent and saved to Kajal's inbox.",
        id: entry.id,
      });
    }

    // 4. Owner Authentication Routes
    if (method === "GET" && pathname === "/api/auth/status") {
      return sendJson(res, 200, {
        needsSetup: !config.passwordHash,
        authenticated: isOwnerAuthenticated(req, config),
      });
    }

    if (method === "POST" && pathname === "/api/auth/setup") {
      if (config.passwordHash) {
        return sendJson(res, 403, { error: "Owner password is already configured." });
      }
      const body = await readJsonBody(req, 8 * 1024);
      const password = String(body.password || "");
      if (password.length < 8) {
        return sendJson(res, 400, { error: "Password must be at least 8 characters long." });
      }
      const salt = crypto.randomBytes(16).toString("hex");
      config.passwordSalt = salt;
      config.passwordHash = hashPassword(password, salt);
      writeJson(CONFIG_FILE, config);
      setSessionCookie(res, config);
      return sendJson(res, 201, { ok: true, authenticated: true });
    }

    if (method === "POST" && pathname === "/api/auth/login") {
      const clientIp = req.socket.remoteAddress || "local";
      const now = Date.now();
      const record = loginAttempts.get(clientIp) || { count: 0, resetAt: now + 5 * 60 * 1000 };
      if (now > record.resetAt) {
        record.count = 0;
        record.resetAt = now + 5 * 60 * 1000;
      }
      if (record.count >= 8) {
        return sendJson(res, 429, { error: "Too many login attempts. Please wait 5 minutes." });
      }

      if (!config.passwordHash) {
        return sendJson(res, 400, { error: "Owner password is not set up yet." });
      }

      const body = await readJsonBody(req, 8 * 1024);
      const password = String(body.password || "");
      if (!verifyPassword(password, config)) {
        record.count += 1;
        loginAttempts.set(clientIp, record);
        return sendJson(res, 401, { error: "Incorrect password." });
      }

      loginAttempts.delete(clientIp);
      setSessionCookie(res, config);
      return sendJson(res, 200, { ok: true, authenticated: true });
    }

    if (method === "POST" && pathname === "/api/auth/logout") {
      clearSessionCookie(res);
      return sendJson(res, 200, { ok: true, authenticated: false });
    }

    // 5. Protected Owner-Only Mutation & Inbox Routes
    if (pathname.startsWith("/api/owner/")) {
      if (!isOwnerAuthenticated(req, config)) {
        return sendJson(res, 401, {
          error: "Unauthorized. Only Kajal Gupta (owner) can perform this action.",
        });
      }

      if (method === "POST" && pathname === "/api/owner/resume") {
        const body = await readJsonBody(req, 7.5 * 1024 * 1024);
        const buf = decodeBase64Payload(body.base64Data);
        if (!buf || !isValidPdf(buf)) {
          return sendJson(res, 400, {
            error: "Please upload a valid PDF file (maximum 5 MB).",
          });
        }
        const safeName = path.basename(String(body.fileName || "Kajal-Gupta-Resume.pdf")).replace(/[^a-zA-Z0-9._-]/g, "-");
        const storedFile = "Kajal-Gupta-Resume.pdf";
        fs.writeFileSync(path.join(RESUME_DIR, storedFile), buf);
        const meta = {
          fileName: safeName.toLowerCase().endsWith(".pdf") ? safeName : "Kajal-Gupta-Resume.pdf",
          storedFile,
          size: buf.length,
          updatedAt: new Date().toISOString(),
        };
        writeJson(RESUME_META_FILE, meta);
        return sendJson(res, 200, { ok: true, resume: meta });
      }

      if (method === "DELETE" && pathname === "/api/owner/resume") {
        const current = getActiveResumeInfo();
        if (current.filePath && fs.existsSync(current.filePath)) {
          fs.unlinkSync(current.filePath);
        }
        if (fs.existsSync(RESUME_META_FILE)) {
          fs.unlinkSync(RESUME_META_FILE);
        }
        return sendJson(res, 200, { ok: true });
      }

      if (method === "POST" && pathname === "/api/owner/photo") {
        const body = await readJsonBody(req, 7.5 * 1024 * 1024);
        const buf = decodeBase64Payload(body.base64Data);
        const ext = buf ? detectImageExtension(buf) : null;
        if (!buf || !ext) {
          return sendJson(res, 400, {
            error: "Please upload a valid JPG, PNG, or WebP image (maximum 5 MB).",
          });
        }

        // Remove previous custom uploaded profile photos if extension changed
        for (const oldExt of [".jpg", ".png", ".webp"]) {
          if (oldExt !== ext) {
            const candidate = path.join(IMAGES_DIR, `profile-photo${oldExt}`);
            if (fs.existsSync(candidate)) {
              try { fs.unlinkSync(candidate); } catch {}
            }
          }
        }

        const storedFile = `profile-photo${ext}`;
        fs.writeFileSync(path.join(IMAGES_DIR, storedFile), buf);
        const updatedAt = new Date().toISOString();
        writeJson(PHOTO_META_FILE, { storedFile, updatedAt });
        return sendJson(res, 200, {
          ok: true,
          profilePhotoUrl: `assets/images/${storedFile}?v=${encodeURIComponent(updatedAt)}`,
        });
      }

      if (method === "POST" && pathname === "/api/owner/voice") {
        const body = await readJsonBody(req, 7.5 * 1024 * 1024);
        const key = normalizeVoiceKey(body.key || "slide-1");
        const buf = decodeBase64Payload(body.base64Data);
        const info = buf ? detectAudioExtension(buf, body.mimeType || "", body.fileName || "") : null;
        if (!buf || !info) {
          return sendJson(res, 400, {
            error: "Please record or upload a valid WebM, MP3, WAV, OGG, or M4A audio file (max 5 MB).",
          });
        }

        for (const oldExt of [".webm", ".mp3", ".wav", ".ogg", ".m4a"]) {
          if (oldExt !== info.ext) {
            const candidate = path.join(AUDIO_DIR, `voice-${key}${oldExt}`);
            if (fs.existsSync(candidate)) {
              try { fs.unlinkSync(candidate); } catch {}
            }
          }
        }

        const storedFile = `voice-${key}${info.ext}`;
        fs.writeFileSync(path.join(AUDIO_DIR, storedFile), buf);
        const updatedAt = new Date().toISOString();
        const tracks = getVoiceTracksMap();
        tracks[key] = { storedFile, mimeType: info.mime, updatedAt };
        writeJson(VOICE_META_FILE, { tracks });
        return sendJson(res, 200, {
          ok: true,
          key,
          voiceUrl: `/api/voice?key=${encodeURIComponent(key)}&v=${encodeURIComponent(updatedAt)}`,
        });
      }

      if (method === "DELETE" && pathname === "/api/owner/voice") {
        const keyParam = urlObj.searchParams.get("key");
        const tracks = getVoiceTracksMap();
        if (!keyParam || keyParam === "all") {
          for (const entry of Object.values(tracks)) {
            const p = path.join(AUDIO_DIR, entry.storedFile);
            if (fs.existsSync(p)) try { fs.unlinkSync(p); } catch {}
          }
          if (fs.existsSync(VOICE_META_FILE)) fs.unlinkSync(VOICE_META_FILE);
          return sendJson(res, 200, { ok: true });
        }

        const safeKey = normalizeVoiceKey(keyParam);
        if (tracks[safeKey]) {
          const p = path.join(AUDIO_DIR, tracks[safeKey].storedFile);
          if (fs.existsSync(p)) try { fs.unlinkSync(p); } catch {}
          delete tracks[safeKey];
          writeJson(VOICE_META_FILE, { tracks });
        }
        return sendJson(res, 200, { ok: true });
      }

      if (method === "POST" && pathname === "/api/owner/certificates") {
        const body = await readJsonBody(req, 7.5 * 1024 * 1024);
        const title = String(body.title || "").trim();
        const organization = String(body.organization || "").trim();
        const date = String(body.date || "").trim();
        const description = String(body.description || "").trim();
        const credentialId = String(body.credentialId || "").trim();
        const buf = decodeBase64Payload(body.base64Data);
        const ext = buf ? detectImageExtension(buf) : null;

        if (!title || !organization || !date || !buf || !ext) {
          return sendJson(res, 400, {
            error: "Please provide title, organization, date, and a valid JPG/PNG/WebP certificate image.",
          });
        }

        const id = `cert-${crypto.randomUUID().slice(0, 8)}`;
        const storedFile = `${id}${ext}`;
        fs.writeFileSync(path.join(IMAGES_DIR, storedFile), buf);

        const custom = readJson(CUSTOM_ITEMS_FILE, { certificates: [], projects: [] });
        if (!Array.isArray(custom.certificates)) custom.certificates = [];
        const item = {
          id,
          title,
          organization,
          date,
          image: `assets/images/${storedFile}`,
          imageAlt: `${title} certificate issued by ${organization}`,
          description: description || `Certificate issued by ${organization}.`,
          credentialId,
          isCustom: true,
        };
        custom.certificates.push(item);
        writeJson(CUSTOM_ITEMS_FILE, custom);
        return sendJson(res, 201, { ok: true, certificate: item });
      }

      if (method === "DELETE" && pathname === "/api/owner/certificates") {
        const id = urlObj.searchParams.get("id");
        if (!id) return sendJson(res, 400, { error: "Certificate id is required." });
        const custom = readJson(CUSTOM_ITEMS_FILE, { certificates: [], projects: [] });
        const target = (custom.certificates || []).find((c) => c.id === id);
        if (target && target.image) {
          const imgPath = path.join(ROOT_DIR, target.image);
          if (imgPath.startsWith(IMAGES_DIR) && fs.existsSync(imgPath)) {
            try { fs.unlinkSync(imgPath); } catch {}
          }
        }
        custom.certificates = (custom.certificates || []).filter((c) => c.id !== id);
        writeJson(CUSTOM_ITEMS_FILE, custom);
        return sendJson(res, 200, { ok: true });
      }

      if (method === "POST" && pathname === "/api/owner/projects") {
        const body = await readJsonBody(req, 7.5 * 1024 * 1024);
        const title = String(body.title || "").trim();
        const category = String(body.category || "Software & Web").trim();
        const status = String(body.status || "Completed").trim();
        const role = String(body.role || "").trim();
        const description = String(body.description || "").trim();
        const githubUrl = String(body.githubUrl || "").trim();
        const liveUrl = String(body.liveUrl || "").trim();
        const techTags = String(body.techTags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

        if (!title || description.length < 10) {
          return sendJson(res, 400, {
            error: "Please provide a project title and description (at least 10 characters).",
          });
        }

        const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "");
        const id = `proj-${crypto.randomUUID().slice(0, 8)}`;
        const images = [];

        if (body.base64Data) {
          const buf = decodeBase64Payload(body.base64Data);
          const ext = buf ? detectImageExtension(buf) : null;
          if (!buf || !ext) {
            return sendJson(res, 400, {
              error: "Project image must be a valid JPG, PNG, or WebP file (max 5 MB).",
            });
          }
          const storedFile = `${id}${ext}`;
          fs.writeFileSync(path.join(IMAGES_DIR, storedFile), buf);
          images.push({
            src: `assets/images/${storedFile}`,
            title: `${title} Preview`,
            alt: `${title} project preview image`,
          });
        }

        const custom = readJson(CUSTOM_ITEMS_FILE, { certificates: [], projects: [] });
        if (!Array.isArray(custom.projects)) custom.projects = [];
        const filterKey = category.toLowerCase().includes("robot")
          ? "robotics"
          : category.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "web";

        const item = {
          id,
          title,
          category,
          filterKey,
          status,
          description,
          role,
          techTags,
          videos: [],
          images,
          githubUrl: safeUrl(githubUrl),
          liveUrl: safeUrl(liveUrl),
          isCustom: true,
        };
        custom.projects.push(item);
        writeJson(CUSTOM_ITEMS_FILE, custom);
        return sendJson(res, 201, { ok: true, project: item });
      }

      if (method === "DELETE" && pathname === "/api/owner/projects") {
        const id = urlObj.searchParams.get("id");
        if (!id) return sendJson(res, 400, { error: "Project id is required." });
        const custom = readJson(CUSTOM_ITEMS_FILE, { certificates: [], projects: [] });
        const target = (custom.projects || []).find((p) => p.id === id);
        if (target && Array.isArray(target.images)) {
          for (const img of target.images) {
            const imgPath = path.join(ROOT_DIR, img.src || "");
            if (imgPath.startsWith(IMAGES_DIR) && fs.existsSync(imgPath)) {
              try { fs.unlinkSync(imgPath); } catch {}
            }
          }
        }
        custom.projects = (custom.projects || []).filter((p) => p.id !== id);
        writeJson(CUSTOM_ITEMS_FILE, custom);
        return sendJson(res, 200, { ok: true });
      }

      if (method === "GET" && pathname === "/api/owner/messages") {
        const messages = readJson(MESSAGES_FILE, []);
        return sendJson(res, 200, { messages });
      }

      if (method === "DELETE" && pathname === "/api/owner/messages") {
        const id = urlObj.searchParams.get("id");
        if (!id) {
          return sendJson(res, 400, { error: "Message id is required." });
        }
        const existing = readJson(MESSAGES_FILE, []);
        const filtered = existing.filter((m) => m.id !== id);
        writeJson(MESSAGES_FILE, filtered);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: "Owner endpoint not found." });
    }

    // 6. Static Assets & Pages
    if (method === "GET" || method === "HEAD") {
      return serveStaticFile(req, res, pathname);
    }

    return sendJson(res, 405, { error: "Method not allowed." });
  } catch (err) {
    const code = err && err.statusCode ? err.statusCode : 500;
    return sendJson(res, code, { error: err.message || "Internal server error" });
  }
});

server.listen(PORT, HOST, () => {
  getOrInitOwnerConfig();
  console.log(`Kajal Gupta Portfolio Server running on http://${HOST}:${PORT}`);
});
