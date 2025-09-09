# Minimal XEC Wallet

A minimalistic wallet for eCash (XEC) built with React and Vite. This wallet is designed to handle only XEC, not tokens, making it perfect for projects that need a focused, streamlined wallet experience.

## Features

- 🌍 **Multi-language support** - Built-in internationalization
- 📱 **Mobile-friendly** - Responsive design that works on all devices  
- 📷 **QR code support** - Scan QR codes for easy transactions
- ⚡ **Fast development** - Built with Vite for quick development cycles
- 🔄 **Modern state management** - Uses Jotai for predictable state handling

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/zh/xec-wallet.git
cd xec-wallet
npm install
```

### 2. Start Development

```bash
npm run dev
```

Your wallet will be available at `http://localhost:5173`


## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Fix linting issues automatically
npm run lint:fix
```

## Repository Structure

```
xec-wallet/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Main wallet pages
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Helper functions
│   └── i18n/           # Translation files
├── public/             # Static assets
└── dist/               # Built files (after npm run build)
```

## Deployment

### Deploy to Vercel
1. Build your project: `npm run build`
2. Install Vercel CLI: `npm i -g vercel`
3. Deploy: `vercel --prod`


### Deploy Anywhere
The wallet builds to static files, so you can deploy the `dist/` folder to any web server:

```bash
npm run build
# Upload everything in dist/ to your web server
```

## Customizing the Wallet

### Adding New Languages
1. Add translation files in `src/i18n/locales/`
2. Import them in `src/i18n/index.js`
3. The wallet will automatically detect user language

### Styling
- Global styles: `src/components.css`
- The wallet uses modern CSS with CSS custom properties

### Adding Features
1. Create new components in `src/components/`
2. Add new pages in `src/pages/`
3. Use Jotai atoms in `src/atoms.js` for state management

## Troubleshooting

### Common Issues

**Build failing**: Run `npm run lint:fix` to fix common code issues

**Dependencies issues**: Delete `node_modules` and `package-lock.json`, then run `npm install`

## Contributing

This wallet is open source and welcomes contributions!

1. Fork the repository: `https://github.com/zh/xec-wallet`
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test them
4. Run the linter: `npm run lint:fix`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to your branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

## Tech Stack

- **Frontend**: React 19 + Vite 6
- **State Management**: Jotai
- **Styling**: Modern CSS
- **Blockchain**: ecash-lib for eCash integration
- **QR Codes**: Built-in QR code scanning and generation
- **i18n**: react-i18next for translations

## License

This project is open source and available under the [MIT License](LICENSE).