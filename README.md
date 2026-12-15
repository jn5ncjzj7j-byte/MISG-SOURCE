# MISG SOURCE

A public iOS app source using the AltStore-compatible source format.

## Source URLs

- KSign-style filename: https://raw.githubusercontent.com/jn5ncjzj7j-byte/MISG-SOURCE/main/repo.json
- Alternate filename: https://raw.githubusercontent.com/jn5ncjzj7j-byte/MISG-SOURCE/main/source.json

Both JSON files are kept in sync.

## Compatibility

The AltStore source format is supported by KSign, Feather, AltStore and SideStore. ESign supports many AltStore-style sources, but compatibility can vary by app and version. Other sideloading apps may require their own format or conversion.

## Adding apps

Add an app object to the `apps` array in both `repo.json` and `source.json`.

Each app listing should include:
- `name`
- `bundleIdentifier` matching the app's actual Info.plist
- `developerName`
- `localizedDescription`
- `iconURL`
- `versions` with a direct IPA URL, version, release date, description and file size

Keep versions newest-first. Only publish apps and builds you are authorized to distribute. Never publish private certificates, provisioning profiles, passwords, signing keys or other secrets.

## App listing template

A copy-and-edit template is available at [examples/APP_TEMPLATE.json](examples/APP_TEMPLATE.json).

1. Copy the template object into the `apps` array in both `repo.json` and `source.json`.
2. Replace every sample value with details from your own app.
3. Set `bundleIdentifier` to the exact identifier inside the IPA.
4. Set `downloadURL` to a direct download link for your authorized IPA.
5. Set `size` to the IPA file size in bytes.
6. Add newer releases at the beginning of the `versions` array.
7. Remove all placeholder values and test the source before sharing it.

The template is documentation only; it is not included in the live app catalog and its example URL is not a real app download.

## Automatic validation

GitHub Actions runs a source validator on every push to `main` and every pull request targeting `main`. It checks JSON syntax, matching source files, required app and version fields, duplicate bundle identifiers, release URLs and file sizes. Missing or placeholder app icons are reported as warnings so they can be fixed without blocking unrelated source updates.

You can also run the same check locally with Node.js 22 or newer:

```sh
node scripts/validate-source.mjs
```

## Source identity

- Name: MISG SOURCE
- Identifier: com.misg.source

Keep the identifier stable after users have added the source.

## Validation checklist

1. JSON parses successfully.
2. Bundle identifier matches the IPA's Info.plist.
3. Download URL points directly to the intended IPA.
4. Version, release date, minimum iOS version and file size are accurate.
5. You have permission to distribute the app.

