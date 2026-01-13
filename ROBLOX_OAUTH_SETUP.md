# Roblox OAuth Setup Guide

## Overview

This application uses Roblox OAuth for authentication. Users can only sign in/register using their Roblox accounts.

## Prerequisites

- Roblox Developer Account (create at https://create.roblox.com/)
- Firebase Project with Authentication enabled
- A production domain (for Roblox OAuth redirect URI)

## Setup Steps

### 1. Create Roblox OAuth Application

1. Go to https://create.roblox.com/credentials
2. Click "Create Credentials"
3. Select "OAuth 2.0 Credentials"
4. Fill in the application details:
   - **Name**: RbxAssets
   - **Description**: Asset marketplace for Roblox creators

### 2. Configure Roblox OAuth Settings

1. In your credentials page, set up the OAuth endpoints:
   - **Redirect URI**: `https://yourdomain.com/auth/roblox/callback`
   - **Scopes**: `openid profile` (minimum required)

2. After creation, you'll receive:
   - **Client ID**: Copy this value
   - **Client Secret**: Copy this value (keep it secret!)

### 3. Set Environment Variables

Create a `.env` file in the root directory with:

```env
# Roblox OAuth Credentials
VITE_ROBLOX_OAUTH_CLIENT_ID=your_client_id_here
ROBLOX_OAUTH_CLIENT_SECRET=your_client_secret_here

# Firebase Configuration
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

# Firebase Admin SDK
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account",...}'
```

### 4. Firebase Setup

1. Enable Anonymous Authentication in Firebase Console
2. Ensure Firestore Database Rules allow:
   - Creating new user documents
   - Updating user data
   - Reading token wallets

## How It Works

### User Registration Flow

1. User clicks "Sign Up with Roblox"
2. Redirected to Roblox OAuth login
3. User authorizes RbxAssets application
4. Roblox redirects back to `/auth/roblox/callback` with authorization code
5. Backend exchanges code for access token
6. Backend fetches Roblox user info
7. Backend creates/finds Firebase user
8. Frontend receives custom Firebase token
9. User signed in to both Roblox and Firebase

### User Login Flow

Same as registration, but existing users are automatically matched by Roblox ID.

## Database Schema

### Users Collection

```javascript
{
  uid: "firebase-uid",
  email: "roblox_[id]@rbxassets.local",
  username: "roblox-username",
  displayName: "Roblox Display Name",
  robloxId: "12345678",
  robloxUsername: "username",
  role: "member",
  profileImage: "https://www.roblox.com/thumbs/avatar.ashx?...",
  isBanned: false,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Token Wallets Collection

```javascript
{
  userId: "firebase-uid",
  balance: 100,
  totalEarned: 100,
  totalSpent: 0,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## Testing

### Local Development

For local development with `localhost:5173`:

1. Update Roblox OAuth redirect URI to: `http://localhost:5173/auth/roblox/callback`
2. Set `VITE_ROBLOX_OAUTH_CLIENT_ID` in `.env.local`
3. Set `ROBLOX_OAUTH_CLIENT_SECRET` as server environment variable

### Production

1. Update Roblox OAuth redirect URI to: `https://yourdomain.com/auth/roblox/callback`
2. Deploy environment variables to production

## Troubleshooting

### "Invalid redirect URI"

- Ensure redirect URI in Roblox settings exactly matches your application
- For local: `http://localhost:5173/auth/roblox/callback`
- For production: `https://yourdomain.com/auth/roblox/callback`

### "Failed to exchange code for token"

- Check `ROBLOX_OAUTH_CLIENT_SECRET` is correct
- Verify Client ID and Secret match Roblox credentials
- Check server logs for detailed error

### "Failed to sign in with Roblox account"

- Ensure Firebase Admin SDK is properly configured
- Check `FIREBASE_SERVICE_ACCOUNT_KEY` contains valid JSON
- Verify Firestore is accessible

### User not created in Firestore

- Check Firestore Rules allow creating documents in `users` collection
- Verify `tokenWallets` creation is enabled
- Check browser console for errors

## Security Notes

1. **Client Secret**: Never expose `ROBLOX_OAUTH_CLIENT_SECRET` in frontend code
2. **Custom Tokens**: Firebase custom tokens are short-lived and secure
3. **Redirect URI**: Always use HTTPS in production
4. **CORS**: Backend handles token exchange (CORS-safe)

## References

- [Roblox OAuth Documentation](https://create.roblox.com/docs/reference/oauth)
- [Firebase Custom Auth](https://firebase.google.com/docs/auth/admin/create-custom-tokens)
