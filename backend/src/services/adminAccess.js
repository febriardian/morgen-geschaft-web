import { hasAdminClaim, hasAdminMfa } from "../utils/security.js";

export class AdminAccessError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function verifyAccessManager(auth, authorization) {
  if (typeof authorization !== "string" || !authorization.startsWith("Bearer ")) {
    throw new AdminAccessError(403, "Silakan masuk sebagai admin.");
  }
  const decoded = await auth.verifyIdToken(authorization.slice(7).trim(), true);
  if (!hasAdminClaim(decoded) || !hasAdminMfa(decoded)) {
    throw new AdminAccessError(403, "Selesaikan verifikasi Authenticator terlebih dahulu.");
  }
  const user = await auth.getUser(decoded.uid);
  if (user.disabled || !user.emailVerified || !hasAdminClaim(user.customClaims)) {
    throw new AdminAccessError(403, "Akses admin tidak tersedia.");
  }
  return user;
}

export function adminAccessSummary(user, currentUid) {
  return {
    uid: user.uid,
    email: user.email || "",
    current: user.uid === currentUid,
    disabled: user.disabled === true,
    emailVerified: user.emailVerified === true,
    hasAuthenticator: (user.multiFactor?.enrolledFactors || []).some((factor) => factor.factorId === "totp"),
  };
}

export async function listAdminAccess({ auth, db, actor }) {
  const snapshot = await db.collection("admins").where("active", "==", true).limit(100).get();
  const identifiers = [...new Set([actor.uid, ...snapshot.docs.map((item) => item.id)])];
  const users = [];
  for (let offset = 0; offset < identifiers.length; offset += 100) {
    const page = await auth.getUsers(identifiers.slice(offset, offset + 100).map((uid) => ({ uid })));
    users.push(...page.users);
  }
  return users.filter((user) => hasAdminClaim(user.customClaims))
    .map((user) => adminAccessSummary(user, actor.uid))
    .sort((a, b) => Number(b.current) - Number(a.current) || a.email.localeCompare(b.email));
}

export async function inviteAdminAccess({ auth, db, actor, email: rawEmail, sendInvite, mailReady, loginUrl }) {
  if (typeof rawEmail !== "string" || rawEmail.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(rawEmail.trim())) {
    throw new AdminAccessError(400, "Masukkan email yang valid.");
  }
  const email = rawEmail.trim().toLowerCase();
  if (!mailReady()) throw new AdminAccessError(503, "Email undangan belum tersedia. Periksa pengaturan SMTP.");
  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    // The recipient chooses a password through Firebase's single-use email link.
    user = await auth.createUser({ email, emailVerified: false, disabled: false });
  }
  if (user.disabled) throw new AdminAccessError(409, "Akun ini dinonaktifkan.");
  if (hasAdminClaim(user.customClaims)) throw new AdminAccessError(409, "Email ini sudah memiliki akses admin.");

  const setupUrl = await auth.generatePasswordResetLink(email, { url: loginUrl });
  await sendInvite({ email, setupUrl, loginUrl });
  // Persist the registry and actor before granting authority. A failed email or
  // registry write never grants access. Firebase claims remain authoritative.
  const record = db.collection("admins").doc(user.uid);
  await record.set({ email, active: true, invitedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), updatedBy: actor.uid }, { merge: true });
  try {
    await auth.setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
  } catch (error) {
    await record.set({ active: false }, { merge: true });
    throw error;
  }
  return adminAccessSummary({ ...user, customClaims: { ...user.customClaims, admin: true } }, actor.uid);
}
