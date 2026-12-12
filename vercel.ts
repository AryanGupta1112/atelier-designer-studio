const renderApiUrl = process.env.RENDER_API_URL?.replace(/\/+$/, "");

if (!renderApiUrl) {
  throw new Error(
    "Set RENDER_API_URL in the Vercel project environment before deploying.",
  );
}

export const config = {
  buildCommand: "npm run build -w client",
  installCommand: "npm ci",
  outputDirectory: "client/dist",
  rewrites: [
    {
      source: "/api/:path*",
      destination: `${renderApiUrl}/api/:path*`,
    },
    { source: "/:path*", destination: "/index.html" },
  ],
};
