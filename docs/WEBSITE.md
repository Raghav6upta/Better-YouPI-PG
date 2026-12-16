# Better YouPI project website

[Website](https://raghav6upta.github.io/Better-YouPI-PG/) · [Brand assets](https://raghav6upta.github.io/Better-YouPI-PG/brand.html)

The files in `site/` are the complete GitHub Pages site. They require no build, payment services, account access or external asset requests. Serve the folder over HTTP to preview it, for example with `python -m http.server 4178 --bind 127.0.0.1 --directory site` from the project root.

The illustrated checkout uses fictional values. Keep it separate from real payments. Keep licensing, session requirements and receipt matching limits aligned with [the project README](../README.md).

## Before publishing

- Check the main page and brand page on desktop and phone widths. Scroll through all four stages in both directions and check reduced motion.
- Test the navigation, code tabs, copy button, beta link, FAQ and asset downloads. Keep internal paths relative to support the project URL.
- Keep the DM Sans, Phosphor and Octicons notices with their assets.

## Publishing a reviewed revision

Pages serves the root of `gh-pages`. To prepare a release from a reviewed commit, split just the site history. Inspect the file list before publishing and follow the repository push approval process.

```powershell
git fetch --prune --all
$siteCommit = git subtree split --prefix=site HEAD
git ls-tree -r --name-only $siteCommit
```

After approval, publish with `git push origin "${siteCommit}:refs/heads/gh-pages"`. If the remote has diverged, inspect it before continuing. Never publish the payment gateway tree, local data directory or credentials. Verify both pages at their public URLs after GitHub finishes deploying.
