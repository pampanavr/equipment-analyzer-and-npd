<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Equipment Analyzer and NPD

An AI-powered application for equipment analysis and new product development, built with React, TypeScript, and Google's Gemini AI.

[![Netlify Status](https://api.netlify.com/api/v1/badges/YOUR-BADGE-ID/deploy-status)](https://app.netlify.com/sites/YOUR-SITE-NAME/deploys)

## Features

- 🤖 **AI-Powered Analysis**: Leverages Google Gemini AI for intelligent equipment analysis
- ⚡ **Fast & Modern**: Built with Vite and React 19 for optimal performance
- 📱 **Responsive Design**: Works seamlessly across desktop and mobile devices
- 🔒 **Secure**: Environment-based API key management
- 🚀 **Easy Deployment**: Ready for Netlify deployment with one click

## Tech Stack

- **Frontend**: React 19, TypeScript
- **Build Tool**: Vite 6
- **AI Integration**: Google Gemini API (@google/genai)
- **Styling**: CSS Modules
- **Deployment**: Netlify

## Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Google Gemini API key ([Get one here](https://ai.google.dev/))

### Local Development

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
   
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   
   Then add your Gemini API key to `.env.local`:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   
   The app will be available at `http://localhost:3000`

5. **Build for production**
   ```bash
   npm run build
   ```

## Deployment

This application is configured for easy deployment to Netlify. See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

### Quick Deploy to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/pampanavr/equipment-analyzer-and-npd)

**Important**: After deployment, don't forget to add your `GEMINI_API_KEY` environment variable in Netlify's site settings.

## Project Structure

```
equipment-analyzer-and-npd/
├── components/          # React components
├── services/           # API services
├── utils/              # Utility functions
├── App.tsx             # Main application component
├── index.tsx           # Application entry point
├── constants.ts        # Application constants
├── types.ts            # TypeScript type definitions
├── vite.config.ts      # Vite configuration
├── netlify.toml        # Netlify deployment configuration
└── DEPLOYMENT.md       # Deployment guide
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | Yes |

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For issues or questions:
- Open an issue on [GitHub](https://github.com/pampanavr/equipment-analyzer-and-npd/issues)
- Check the [Deployment Guide](./DEPLOYMENT.md)
- View the app in [AI Studio](https://ai.studio/apps/drive/1JO2-M5P22NwVecsCAznwSyT0qck5qHHC)

## Acknowledgments

- Built with [Google Gemini AI](https://ai.google.dev/)
- Powered by [Vite](https://vitejs.dev/)
- Deployed on [Netlify](https://www.netlify.com/)
