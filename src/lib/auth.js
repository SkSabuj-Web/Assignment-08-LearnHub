import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.MONGODB_DB || "social_development");

function validatePassword(password) {
  if (typeof password !== "string" || password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  return null;
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      role: { type: "string", required: false, input: true, defaultValue: "user" },
      sellerStatus: { type: "string", required: false, input: false, defaultValue: "none" },
      profileImage: { type: "string", required: false, input: false, defaultValue: "" },
      phone: { type: "string", required: false, input: false, defaultValue: "" },
      address: { type: "string", required: false, input: false, defaultValue: "" },
      businessName: { type: "string", required: false, input: false, defaultValue: "" },
      businessDescription: { type: "string", required: false, input: false, defaultValue: "" },
      isBanned: { type: "boolean", required: false, input: false, defaultValue: false },
      wishlist: { type: "string[]", required: false, input: false, defaultValue: [] },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = ctx.body || {};
      const passwordError = validatePassword(body.password);
      if (passwordError) throw APIError.from("BAD_REQUEST", { message: passwordError, code: "INVALID_PASSWORD" });
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        throw APIError.from("BAD_REQUEST", { message: "Name must be at least 2 characters." });
      }

      // Only buyers or pending sellers can self-register; admin is never self-assignable
      const requestedRole = body.role === "seller" ? "seller" : "user";
      ctx.body.role = requestedRole;
      ctx.body.sellerStatus = requestedRole === "seller" ? "pending" : "none";
      delete ctx.body.isBanned;
      delete ctx.body.wishlist;
      if (body.profileImage && !body.image) ctx.body.image = body.profileImage;
    }),
  },

  plugins: [jwt()],

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 7 * 24 * 60 * 60,
    },
  },
});
