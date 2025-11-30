# Deployment Guide

This guide will help you deploy the Equipment Analyzer and NPD application to GitHub and Netlify.

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git installed
- GitHub account
- Netlify account
- Google Gemini API key

## Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/pampanavr/equipment-analyzer-and-npd.git
   cd equipment-analyzer-and-npd
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local`
   - Add your Gemini API key:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

## GitHub Setup

1. **Initialize Git (if not already done)**
   ```bash
   git init
   ```

2. **Add remote repository**
   ```bash
   git remote add origin https://github.com/pampanavr/equipment-analyzer-and-npd.git
   ```

3. **Commit and push your code**
   ```bash
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git push -u origin main
   ```

## Netlify Deployment

### Option 1: Deploy via Netlify UI (Recommended)

1. **Log in to Netlify**
   - Go to [https://app.netlify.com](https://app.netlify.com)
   - Sign in with your GitHub account

2. **Create a new site**
   - Click "Add new site" → "Import an existing project"
   - Choose "GitHub" as your Git provider
   - Authorize Netlify to access your GitHub account
   - Select the `equipment-analyzer-and-npd` repository

3. **Configure build settings**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Click "Deploy site"

4. **Add environment variables**
   - Go to Site settings → Environment variables
   - Add the following variable:
     - Key: `GEMINI_API_KEY`
     - Value: Your actual Gemini API key
   - Click "Save"

5. **Redeploy**
   - Go to Deploys tab
   - Click "Trigger deploy" → "Deploy site"

### Option 2: Deploy via Netlify CLI

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Initialize Netlify**
   ```bash
   netlify init
   ```
   - Choose "Create & configure a new site"
   - Select your team
   - Enter a site name (or leave blank for auto-generated)

4. **Set environment variables**
   ```bash
   netlify env:set GEMINI_API_KEY "your_actual_api_key_here"
   ```

5. **Deploy**
   ```bash
   netlify deploy --prod
   ```

## Post-Deployment

1. **Verify the deployment**
   - Visit your Netlify site URL
   - Test all features to ensure they work correctly

2. **Custom domain (optional)**
   - Go to Site settings → Domain management
   - Add your custom domain
   - Follow Netlify's instructions to configure DNS

## Troubleshooting

### Blank page after deployment
- Check that environment variables are set correctly in Netlify
- Verify the build completed successfully
- Check browser console for errors

### API errors
- Ensure `GEMINI_API_KEY` is set in Netlify environment variables
- Verify the API key is valid and has the necessary permissions
- Check that the API key has billing enabled (if required)

### Build failures
- Check Node.js version (should be 18+)
- Verify all dependencies are listed in `package.json`
- Review build logs in Netlify for specific errors

## Continuous Deployment

Once connected to GitHub, Netlify will automatically deploy:
- Every push to the `main` branch triggers a production deployment
- Pull requests create deploy previews for testing

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key for AI features | Yes |

## Support

For issues or questions:
- Check the [Netlify documentation](https://docs.netlify.com)
- Review [Vite deployment guide](https://vitejs.dev/guide/static-deploy.html)
- Open an issue on GitHub
