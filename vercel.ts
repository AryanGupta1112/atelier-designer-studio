const renderApiUrl = process.env.RENDER_API_URL?.replace(/\/+$/, "");

export const config = {
  framework: "vite",
  buildCommand: "node scripts/verify-deploy-env.mjs && npm run build -w client",
  installCommand: "npm ci",
  outputDirectory: "client/dist",
  rewrites: [
    ...(renderApiUrl
      ? [
          {
            source: "/api/:path*",
            destination: `${renderApiUrl}/api/:path*`,
          },
        ]
      : []),
    { source: "/:path*", destination: "/index.html" },
  ],
};
