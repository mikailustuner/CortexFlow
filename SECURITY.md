# Security Policy

## Supported Versions

We provide security updates for the following versions of CORTEXFLOW:

| Version | Supported          |
| ------- | ------------------ |
| 2.0.x   | :white_check_mark: |
| 1.0.x   | :x:                |

## Privacy & Security

CORTEXFLOW is designed with privacy and security as core principles:

### Data Handling
- **No Data Collection**: We do not collect, store, or transmit any personal data
- **Local Processing**: All AI processing happens locally in your browser
- **No Tracking**: No user behavior tracking or analytics
- **No External Servers**: All functionality works without external API calls

### Permissions
CORTEXFLOW requests minimal permissions:
- `storage`: For local data storage
- `tabs`: For tab management
- `activeTab`: For content analysis
- `scripting`: For content injection
- `sidePanel`: For the side panel interface
- `declarativeNetRequest`: For content filtering (unused)

### Security Measures
- **Content Security Policy**: Strict CSP headers
- **Input Validation**: All user inputs are validated
- **Error Handling**: Comprehensive error handling prevents crashes
- **Memory Management**: Efficient memory usage prevents leaks
- **Type Safety**: TypeScript ensures type safety

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

### How to Report
1. **Email**: Send details to [security@cortexflow.ai](mailto:security@cortexflow.ai)
2. **Include**:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

### What to Expect
- We will acknowledge receipt within 24 hours
- We will investigate and provide updates
- We will work with you to resolve the issue
- We will credit you in our security advisories (if desired)

### Please Do Not
- Disclose the vulnerability publicly before we have a chance to fix it
- Use the vulnerability for malicious purposes
- Access or modify data that doesn't belong to you

## Security Best Practices

### For Users
- Keep CORTEXFLOW updated to the latest version
- Only install from official sources
- Review permissions before installation
- Report suspicious behavior immediately

### For Developers
- Follow secure coding practices
- Validate all inputs
- Use TypeScript for type safety
- Regular security audits
- Keep dependencies updated

## Security Updates

We release security updates as soon as possible after discovering vulnerabilities. Updates are distributed through:
- Chrome Web Store
- GitHub releases
- Our official website

## Contact

For security-related questions or concerns:
- **Email**: [security@cortexflow.ai](mailto:security@cortexflow.ai)
- **GitHub**: [Create a private security advisory](https://github.com/cortexflow/cortexflow/security/advisories/new)

## Acknowledgments

We thank the security researchers and community members who help keep CORTEXFLOW secure.

---

**Last Updated**: December 19, 2024
