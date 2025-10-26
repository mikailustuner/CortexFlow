# Contributing to CORTEXFLOW

Thank you for your interest in contributing to CORTEXFLOW! We welcome contributions from the community and appreciate your help in making this project better.

## How to Contribute

### Reporting Issues

If you find a bug or have a feature request, please:

1. Check if the issue already exists in our [Issues](https://github.com/cortexflow/cortexflow/issues) page
2. Create a new issue with a clear title and description
3. Include steps to reproduce the problem (for bugs)
4. Specify your browser version and operating system

### Suggesting Features

We love new ideas! When suggesting features:

1. Check if the feature has already been requested
2. Provide a clear description of the proposed feature
3. Explain how it would benefit users
4. Consider the privacy and performance implications

### Code Contributions

#### Setting Up Development Environment

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/yourusername/cortexflow.git
   cd cortexflow
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Build the project:
   ```bash
   npm run build
   ```

#### Development Workflow

1. Create a new branch for your feature/fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Make your changes
3. Test your changes thoroughly
4. Run the linter:
   ```bash
   npm run lint
   ```
5. Build the project to ensure no errors:
   ```bash
   npm run build
   ```
6. Commit your changes with a clear message
7. Push to your fork and create a Pull Request

#### Code Style Guidelines

- Use TypeScript for all new code
- Follow existing code formatting and naming conventions
- Add comments for complex logic
- Write clear commit messages
- Ensure all tests pass

#### Testing

Before submitting a PR:

1. Test the extension in Chrome
2. Verify all features work as expected
3. Check for console errors
4. Test on different websites
5. Ensure performance is not negatively impacted

## Development Guidelines

### Architecture

CORTEXFLOW follows a modular architecture:

- `src/background.ts` - Service worker and main logic
- `src/contentScript.ts` - Content script for page interaction
- `src/lib/` - Shared libraries and utilities
- `sidepanel/` - React-based sidepanel UI

### Key Principles

1. **Privacy First**: All processing happens locally
2. **Performance**: Optimize for speed and efficiency
3. **User Experience**: Intuitive and helpful interface
4. **Accessibility**: Support for all users
5. **Maintainability**: Clean, well-documented code

### Chrome Extension Guidelines

- Follow Chrome Extension Manifest V3 requirements
- Respect user permissions and privacy
- Handle errors gracefully
- Optimize for performance
- Test across different Chrome versions

## Pull Request Process

1. Ensure your PR addresses a specific issue or adds a clear feature
2. Provide a clear description of changes
3. Include screenshots for UI changes
4. Test thoroughly before submitting
5. Respond to feedback promptly

## Code of Conduct

We are committed to providing a welcoming and inclusive environment. Please:

- Be respectful and constructive
- Focus on the issue, not the person
- Help others learn and grow
- Follow our community guidelines

## Questions?

If you have questions about contributing, please:

1. Check our [Documentation](https://cortexflow.ai/docs)
2. Open a [Discussion](https://github.com/cortexflow/cortexflow/discussions)
3. Contact us at [contact@cortexflow.ai](mailto:contact@cortexflow.ai)

Thank you for contributing to CORTEXFLOW! 🧠✨
