import { readFile } from "node:fs/promises";

const files = ["repo.json", "source.json"];
const sources = await Promise.all(
  files.map(async (file) => {
    const raw = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    try {
      return { file, raw, data: JSON.parse(raw) };
    } catch (error) {
      throw new Error(`${file}: invalid JSON: ${error.message}`);
    }
  })
);

const errors = [];
const warnings = [];
const [repo, source] = sources;

if (repo.raw !== source.raw) {
  errors.push("repo.json and source.json must contain identical JSON.");
}

for (const { file, data } of sources) {
  for (const key of ["name", "identifier"]) {
    if (typeof data[key] !== "string" || !data[key].trim()) {
      errors.push(`${file}: ${key} must be a non-empty string.`);
    }
  }

  if (!Array.isArray(data.apps)) {
    errors.push(`${file}: apps must be an array.`);
    continue;
  }

  if (!Array.isArray(data.news)) {
    errors.push(`${file}: news must be an array.`);
  }

  const bundleIds = new Set();

  for (const [appIndex, app] of data.apps.entries()) {
    const label = `${file}: apps[${appIndex}]`;

    for (const key of ["name", "bundleIdentifier", "developerName", "localizedDescription"]) {
      if (typeof app[key] !== "string" || !app[key].trim()) {
        errors.push(`${label}: ${key} must be a non-empty string.`);
      }
    }

    if (typeof app.bundleIdentifier === "string") {
      if (bundleIds.has(app.bundleIdentifier)) {
        errors.push(`${label}: duplicate bundleIdentifier ${app.bundleIdentifier}.`);
      }
      bundleIds.add(app.bundleIdentifier);
    }

    if (app.iconURL) {
      try {
        const icon = new URL(app.iconURL);
        if (!["http:", "https:"].includes(icon.protocol)) {
          errors.push(`${label}: iconURL must use HTTP or HTTPS.`);
        }
        if (icon.hostname === "example.com") {
          warnings.push(`${label}: iconURL still points to example.com.`);
        }
      } catch {
        errors.push(`${label}: iconURL is not a valid URL.`);
      }
    } else {
      warnings.push(`${label}: iconURL is missing.`);
    }

    if (!Array.isArray(app.versions) || app.versions.length === 0) {
      errors.push(`${label}: versions must contain at least one release.`);
      continue;
    }

    const releaseIds = new Set();

    for (const [versionIndex, version] of app.versions.entries()) {
      const releaseLabel = `${label}: versions[${versionIndex}]`;

      for (const key of ["version", "buildVersion", "date", "downloadURL"]) {
        if (typeof version[key] !== "string" || !version[key].trim()) {
          errors.push(`${releaseLabel}: ${key} must be a non-empty string.`);
        }
      }

      if (typeof version.date === "string" && Number.isNaN(Date.parse(version.date))) {
        errors.push(`${releaseLabel}: date must be a valid date.`);
      }

      if (typeof version.downloadURL === "string") {
        try {
          const download = new URL(version.downloadURL);
          if (!["http:", "https:"].includes(download.protocol)) {
            errors.push(`${releaseLabel}: downloadURL must use HTTP or HTTPS.`);
          }
          if (download.hostname === "example.com") {
            errors.push(`${releaseLabel}: downloadURL cannot use example.com.`);
          }
        } catch {
          errors.push(`${releaseLabel}: downloadURL is not a valid URL.`);
        }
      }

      if (!Number.isSafeInteger(version.size) || version.size <= 0) {
        errors.push(`${releaseLabel}: size must be a positive integer in bytes.`);
      }

      const releaseId = `${version.version}+${version.buildVersion}`;
      if (releaseIds.has(releaseId)) {
        errors.push(`${releaseLabel}: duplicate version/buildVersion ${releaseId}.`);
      }
      releaseIds.add(releaseId);
    }
  }
}

for (const warning of warnings) {
  console.warn(`WARNING: ${warning}`);
}

if (errors.length) {
  for (const error of errors) {
    console.error(`ERROR: ${error}`);
  }
  process.exitCode = 1;
} else {
  console.log("Source validation passed.");
  console.log(`Validated ${repo.data.apps.length} app listing(s).`);
}
