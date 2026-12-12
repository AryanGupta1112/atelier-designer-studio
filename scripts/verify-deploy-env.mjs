const value = process.env.RENDER_API_URL;
if (!value) {
  throw new Error("Set RENDER_API_URL in the Vercel project environment.");
}

const apiUrl = new URL(value);
if (apiUrl.protocol !== "https:") {
  throw new Error("RENDER_API_URL must be an https URL.");
}
