import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "true";

function resolvePagesBasePath() {
  const configuredBasePath = process.env.PAGES_BASE_PATH;

  if (configuredBasePath !== undefined) {
    return configuredBasePath.replace(/\/$/, "");
  }

  if (!isStaticExport || process.env.GITHUB_ACTIONS !== "true") {
    return "";
  }

  const repository = process.env.GITHUB_REPOSITORY;
  const repositoryOwner = process.env.GITHUB_REPOSITORY_OWNER;
  const repositoryName = repository?.split("/")[1] ?? "";

  if (!repositoryName || repositoryName === `${repositoryOwner}.github.io`) {
    return "";
  }

  return `/${repositoryName}`;
}

const basePath = resolvePagesBasePath();

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: "export",
        trailingSlash: true,
      }
    : {}),
  images: {
    unoptimized: true,
  },
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
