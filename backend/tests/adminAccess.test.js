import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createAdminAccessRouter, adminLoginUrl } from "../src/routes/adminAccess.js";

function fixture(overrides = {}) {
  const users = new Map([
    ["manager", { uid: "manager", email: "manager@example.test", emailVerified: true, customClaims: { admin: true }, multiFactor: { enrolledFactors: [{ factorId: "totp" }] } }],
    ["customer", { uid: "customer", email: "member@example.test", emailVerified: true, customClaims: { customer: true, loyaltyTier: "regular" } }],
  ]);
  const state = { grants: [], mail: [], writes: [], created: [], registry: new Map(), verified: [] };
  const auth = {
    async verifyIdToken(token, checkRevoked) {
      state.verified.push(checkRevoked);
      if (token === "expired") throw new Error("auth/id-token-revoked: private provider details");
      return { uid: "manager", admin: token !== "customer", email_verified: token !== "unverified", firebase: { ...(token !== "no-mfa" ? { sign_in_second_factor: "totp" } : {}) } };
    },
    async getUser(uid) { return users.get(uid); },
    async getUsers(identifiers) { return { users: identifiers.map(({ uid }) => users.get(uid)).filter(Boolean) }; },
    async getUserByEmail(email) {
      const user = [...users.values()].find((item) => item.email === email);
      if (user) return user;
      throw Object.assign(new Error("User not found"), { code: "auth/user-not-found" });
    },
    async createUser(data) {
      state.created.push(data);
      const user = { uid: "new-admin", ...data, customClaims: {} };
      users.set(user.uid, user);
      return user;
    },
    async generatePasswordResetLink(email, options) {
      assert.equal(options.url, "https://store.example.test/id/admin");
      return `https://identity.example.test/setup?email=${encodeURIComponent(email)}`;
    },
    async setCustomUserClaims(uid, claims) {
      if (overrides.claimFailure) throw new Error("Private claim failure");
      state.grants.push({ uid, claims });
      users.get(uid).customClaims = claims;
    },
  };
  const db = { collection(name) {
    assert.equal(name, "admins");
    return {
      where(field, comparison, value) {
        assert.deepEqual([field, comparison, value], ["active", "==", true]);
        return { limit: () => ({ get: async () => ({ docs: [...state.registry].filter(([, data]) => data.active).map(([id]) => ({ id })) }) }) };
      },
      doc(uid) { return { async set(data) {
        if (overrides.registryFailure) throw new Error("Private registry failure");
        state.writes.push({ uid, data });
        state.registry.set(uid, { ...state.registry.get(uid), ...data });
      } }; },
    };
  } };
  const app = express();
  app.use(express.json());
  app.use(createAdminAccessRouter({ authProvider: () => auth, dbProvider: () => db, loginUrl: () => "https://store.example.test/id/admin", mailReady: () => !overrides.smtpMissing, sendInvite: async (message) => {
    if (overrides.mailFailure) throw new Error("Private SMTP password details");
    state.mail.push(message);
  }, inviteThrottle: (_req, _res, next) => next(), listThrottle: (_req, _res, next) => next() }));
  return { app, state, users };
}

async function runFixture(overrides, callback) {
  const context = fixture(overrides);
  const server = context.app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    await callback({ ...context, request: async ({ token = "manager", method = "GET", body } = {}) => {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/access`, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) });
      return { status: response.status, data: await response.json(), cache: response.headers.get("cache-control") };
    } });
  } finally { await new Promise((resolve) => server.close(resolve)); }
}

describe("Admin access API", () => {
  for (const token of [null, "customer", "unverified", "no-mfa", "expired"]) {
    it(`rejects ${token || "missing"} authorization before reading or granting access`, async () => {
      await runFixture({}, async ({ request, state }) => {
        assert.equal((await request({ token })).status, 403);
        assert.equal((await request({ token, method: "POST", body: { email: "new@example.test", admin: true } })).status, 403);
        assert.equal(state.grants.length, 0);
        assert.equal(state.mail.length, 0);
        assert.ok(state.verified.every(Boolean));
      });
    });
  }

  it("rejects a disabled or deauthorized admin even with a previously signed claim", async () => {
    for (const update of [{ disabled: true }, { customClaims: {} }, { emailVerified: false }]) {
      await runFixture({}, async ({ users, request }) => {
        Object.assign(users.get("manager"), update);
        assert.equal((await request()).status, 403);
      });
    }
  });

  it("includes the signed-in admin and filters registry records by actual Firebase claims", async () => {
    await runFixture({}, async ({ request, state }) => {
      state.registry.set("customer", { active: true });
      const result = await request();
      assert.equal(result.status, 200);
      assert.equal(result.cache, "no-store");
      assert.deepEqual(result.data.admins, [{ uid: "manager", email: "manager@example.test", current: true, disabled: false, emailVerified: true, hasAuthenticator: true }]);
      assert.ok(!JSON.stringify(result.data).includes("customClaims"));
    });
  });

  it("grants an existing account without replacing unrelated claims or trusting extra request fields", async () => {
    await runFixture({}, async ({ request, state }) => {
      const result = await request({ method: "POST", body: { email: " MEMBER@EXAMPLE.TEST ", emailVerified: true, customClaims: { owner: true }, url: "https://untrusted.example.test" } });
      assert.equal(result.status, 201);
      assert.deepEqual(state.grants, [{ uid: "customer", claims: { customer: true, loyaltyTier: "regular", admin: true } }]);
      assert.equal(state.mail[0].email, "member@example.test");
      assert.equal(state.mail[0].loginUrl, "https://store.example.test/id/admin");
      assert.equal(state.writes[0].data.updatedBy, "manager");
      assert.ok(!JSON.stringify(result.data).includes("setup?"));
      assert.equal((await request()).data.admins.length, 2);
    });
  });

  it("creates a new unverified account without a shared password and emails its setup link", async () => {
    await runFixture({}, async ({ request, state }) => {
      const result = await request({ method: "POST", body: { email: "new@example.test" } });
      assert.equal(result.status, 201);
      assert.deepEqual(state.created, [{ email: "new@example.test", emailVerified: false, disabled: false }]);
      assert.equal(state.mail.length, 1);
      assert.equal(result.data.admin.emailVerified, false);
      assert.equal(result.data.admin.hasAuthenticator, false);
    });
  });

  it("does not change disabled accounts or resend invitations to existing admins", async () => {
    await runFixture({}, async ({ request, state, users }) => {
      users.get("customer").disabled = true;
      for (const email of ["manager@example.test", "member@example.test"]) {
        assert.equal((await request({ method: "POST", body: { email } })).status, 409);
      }
      assert.equal(state.grants.length, 0);
      assert.equal(state.mail.length, 0);
    });
  });

  it("validates email types and lengths before touching Firebase users", async () => {
    await runFixture({}, async ({ request, state }) => {
      for (const email of [null, {}, ["a@b.test"], "invalid", "a\n@b.test", `${"a".repeat(250)}@x.test`]) {
        assert.equal((await request({ method: "POST", body: { email } })).status, 400);
      }
      assert.equal(state.created.length, 0);
      assert.equal(state.grants.length, 0);
    });
  });

  for (const failure of ["smtpMissing", "mailFailure", "registryFailure", "claimFailure"]) {
    it(`does not leave authority granted after ${failure}`, async () => {
      await runFixture({ [failure]: true }, async ({ request, state, users }) => {
        const result = await request({ method: "POST", body: { email: "member@example.test" } });
        assert.equal(result.status, 503);
        assert.notEqual(users.get("customer").customClaims.admin, true);
        assert.equal(state.grants.length, 0);
        assert.ok(!JSON.stringify(result.data).includes("Private"));
        if (failure === "claimFailure") assert.equal(state.registry.get("customer").active, false);
      });
    });
  }
});

describe("Admin invitation destination", () => {
  it("uses a configured site rather than request-provided return URLs", () => {
    assert.equal(adminLoginUrl({ PUBLIC_SITE_URL: "https://store.example.test/path" }), "https://store.example.test/id/admin");
    assert.equal(adminLoginUrl({ PUBLIC_SITE_URL: "http://127.0.0.1:5173" }), "http://127.0.0.1:5173/id/admin");
    for (const origin of ["http://store.example.test", "javascript:alert(1)", "https://name:password@store.example.test"]) assert.throws(() => adminLoginUrl({ PUBLIC_SITE_URL: origin }));
  });
});
