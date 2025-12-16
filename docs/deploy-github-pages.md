# Deploying to GitHub Pages

This guide explains how to deploy the Noam Bavli portfolio to GitHub Pages using GitHub Actions.

## Prerequisites

1. **GitHub Repository**: Your code must be in a GitHub repository
2. **Repository Name**: Note your repository name (e.g., `noam-bavli-portfolio`)
3. **Default Branch**: Main branch should be named `main` (or update the workflow file)

## One-Time Setup

### 1. Enable GitHub Pages in Repository Settings

1. Go to your repository on GitHub
2. Click **Settings** tab
3. Scroll down to **Pages** section
4. Under **Source**, select **GitHub Actions**
5. Click **Save**

### 2. Configure Repository Name

The deployment uses an environment variable `VITE_BASE_PATH` to set the correct base path for assets.

**Option A: Automatic (Recommended)**
- The GitHub Actions workflow will automatically set `VITE_BASE_PATH` to `/<repo-name>/`
- No manual configuration needed

**Option B: Manual Override**
- If you need a different base path, you can add a repository secret:
  1. Go to repository **Settings** → **Secrets and variables** → **Actions**
  2. Click **New repository secret**
  3. Name: `VITE_BASE_PATH`
  4. Value: `/your-repo-name/` (include leading and trailing slashes)

## Deployment

### Automatic Deployment

Once set up, the site automatically deploys when you push to the `main` branch:

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

The GitHub Actions workflow will:
1. Build the project
2. Deploy to GitHub Pages
3. Make it available at: `https://<username>.github.io/<repo-name>/`

### Manual Deployment Trigger

You can also manually trigger a deployment:

1. Go to repository **Actions** tab
2. Click **Deploy to GitHub Pages** workflow
3. Click **Run workflow**

## Accessing Your Site

After deployment completes (usually 2-3 minutes), your site will be available at:

```
https://<your-username>.github.io/<repo-name>/
```

For example: `https://noambavli.github.io/noam-bavli-portfolio/`

## Troubleshooting

### Assets Not Loading

If images, CSS, or JS files don't load, check that the base path is correct. The workflow automatically sets it based on your repository name.

### Routing Issues

The app uses HashRouter (`#/page`), which works well with GitHub Pages subpaths. If you have routing problems, ensure you're using hash-based URLs.

### Build Failures

Check the Actions tab for build errors. Common issues:
- Missing dependencies: Ensure `npm ci` completes successfully
- TypeScript errors: Fix any type errors before deployment

## Local Development

Local development (`npm run dev`) is unaffected and still works on `http://localhost:5173/`.

## Repository Variables

If you need to customize the deployment:

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_BASE_PATH` | Base path for assets | `/<repo-name>/` |

Set these in repository **Settings** → **Secrets and variables** → **Actions** if needed.
