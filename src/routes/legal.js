import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve Terms of Service
router.get('/terms', (req, res) => {
  try {
    const termsPath = path.join(__dirname, '../../assets/legal/terms.md');
    
    // Check if file exists, otherwise return default content
    if (fs.existsSync(termsPath)) {
      const content = fs.readFileSync(termsPath, 'utf8');
      res.json({ content, type: 'markdown' });
    } else {
      // Default terms content
      const defaultTerms = `# Terms of Service

## GenZ Live Platform Terms

### 1. Acceptance of Terms
By using GenZ Live, you agree to be bound by these Terms of Service.

### 2. User Conduct
- No nudity, sexual content, or child exploitation
- Respect other users and community guidelines
- No harassment, bullying, or hate speech
- No illegal activities or content

### 3. Content Policy
- All content must comply with community guidelines
- Users are responsible for their own content
- Platform reserves right to remove inappropriate content

### 4. Privacy
- We collect minimal data necessary for service operation
- See Privacy Policy for details

### 5. Termination
- Platform may terminate accounts for violations
- Users may delete their accounts at any time

### 6. Changes
- Terms may be updated periodically
- Continued use constitutes acceptance of changes

Last updated: ${new Date().toISOString().split('T')[0]}`;
      
      res.json({ content: defaultTerms, type: 'markdown' });
    }
  } catch (error) {
    console.error('Error serving terms:', error);
    res.status(500).json({ error: 'Failed to load terms of service' });
  }
});

// Serve Privacy Policy
router.get('/privacy', (req, res) => {
  try {
    const privacyPath = path.join(__dirname, '../../assets/legal/privacy.md');
    
    // Check if file exists, otherwise return default content
    if (fs.existsSync(privacyPath)) {
      const content = fs.readFileSync(privacyPath, 'utf8');
      res.json({ content, type: 'markdown' });
    } else {
      // Default privacy content
      const defaultPrivacy = `# Privacy Policy

## GenZ Live Privacy Policy

### 1. Information We Collect
- Email address and display name for account creation
- Stream content and chat messages (encrypted)
- Device information for push notifications
- Usage analytics (minimal)

### 2. How We Use Information
- Provide streaming and chat services
- Send push notifications
- Improve platform functionality
- Ensure safety and compliance

### 3. Data Security
- Chat messages are end-to-end encrypted
- Passwords are hashed using bcrypt
- JWT tokens for secure authentication
- HTTPS encryption for all communications

### 4. Third-Party Services
- LiveKit for streaming infrastructure
- Expo for push notifications
- MongoDB Atlas for data storage
- Payment processors (PayPal, M-Pesa)

### 5. Data Retention
- Account data retained until account deletion
- Chat messages encrypted and stored securely
- Analytics data anonymized

### 6. Your Rights
- Access your personal data
- Request data deletion
- Opt out of notifications
- Export your data

### 7. Contact
For privacy concerns, contact: privacy@genzlive.com

Last updated: ${new Date().toISOString().split('T')[0]}`;
      
      res.json({ content: defaultPrivacy, type: 'markdown' });
    }
  } catch (error) {
    console.error('Error serving privacy policy:', error);
    res.status(500).json({ error: 'Failed to load privacy policy' });
  }
});

export default router;

