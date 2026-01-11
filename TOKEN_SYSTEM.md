# Token System Documentation

## Overview

Complete replacement of PayPal payment system with a native token-based currency system.

## Key Features

### 1. **Token Balance Display**

- Located in top-right header next to Display Name
- Shows Robux logo + token count
- Click to open currency logo selector
- Same styling as user profile button

### 2. **Daily Login Bonus**

- Users receive **+5 tokens** every day they log in
- Automatic claim on login
- Tracked in `dailyBonuses` collection
- Consecutive day tracking for future multipliers

### 3. **New User Initialization**

- New users start with **100 starter tokens**
- Wallet automatically created on first login
- Stored in `tokenWallets` collection

### 4. **Asset Purchases**

- All assets priced in tokens
- Conversion: 1 USD = 100 tokens
- **100% of tokens go directly to creator** (no platform fees)
- Transactions stored in `tokenTransactions` collection

### 5. **Currency Logo Selection**

- Users can choose from 10 different currency symbols
- Selection saved to Firebase
- Updates display throughout the site

## File Structure

```
client/
├── lib/
│   ├── tokenService.ts          # Core token operations
│   ├── dailyBonusService.ts     # Daily bonus system
│   └── initializeNewUser.ts     # New user setup
├── hooks/
│   ├── useTokens.ts             # Token balance & wallet hooks
│   └── useDailyBonus.ts         # Daily bonus hook
├── components/
│   ├── TokenBalance.tsx         # Header token display
│   ├── TokenLogoSelector.tsx    # Currency selector modal
│   └── TokenCheckoutModal.tsx   # Purchase checkout
└── contexts/
    └── AuthContext.tsx          # Integrated auth with token init
```

## Database Collections

### `tokenWallets`

```typescript
{
  userId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  currencyLogo: string; // emoji id
  createdAt: Date;
  updatedAt: Date;
}
```

### `tokenTransactions`

```typescript
{
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  type: "purchase" | "transfer" | "reward" | "admin";
  productId?: string;
  productName?: string;
  description: string;
  status: "completed" | "pending" | "failed";
  createdAt: Date;
  updatedAt: Date;
}
```

### `dailyBonuses`

```typescript
{
  userId: string;
  lastBonusDate: Date;
  totalBonusEarned: number;
  consecutiveDays: number;
}
```

## Usage Examples

### Claim Daily Bonus

```typescript
import { claimDailyBonus } from "@/lib/dailyBonusService";

const result = await claimDailyBonus(userId);
if (result.claimed) {
  console.log(`Earned ${result.amount} tokens!`);
}
```

### Purchase Asset

```typescript
import { purchaseAsset } from "@/lib/tokenService";

const transaction = await purchaseAsset(
  buyerId,
  creatorId,
  productId,
  productName,
  tokenAmount,
  creatorName,
  creatorEmail,
);
```

### Add Tokens (Admin)

```typescript
import { addTokens } from "@/lib/tokenService";

await addTokens(userId, 50, "Reward for contest win");
```

### Get Token Balance

```typescript
import { getTokenBalance, useTokenWallet } from "@/lib/tokenService";

// Function
const balance = await getTokenBalance(userId);

// Hook
const { wallet, getCurrencyEmoji } = useTokenWallet(userId);
```

## Configuration

### Daily Bonus Amount

Edit `client/lib/dailyBonusService.ts`:

```typescript
const DAILY_BONUS_AMOUNT = 5; // Change this value
```

### New User Starting Tokens

Edit `client/lib/initializeNewUser.ts`:

```typescript
const INITIAL_TOKEN_AMOUNT = 100; // Change this value
```

### Token to USD Conversion

Edit `client/components/TokenCheckoutModal.tsx`:

```typescript
const tokenPrice = Math.ceil((asset.price || 0) * 100); // 1 USD = 100 tokens
```

## No Platform Fees

- **100% of tokens go directly to creators**
- No 30% platform cut
- Fair distribution model
- Creators keep all earnings

## Future Enhancements

- [ ] Token withdrawal system
- [ ] Marketplace for trading tokens
- [ ] Leaderboards (highest earners)
- [ ] Seasonal bonus events
- [ ] Referral bonus system
- [ ] Creator level tiers with bonus multipliers

## Notes

- Daily bonus resets at midnight UTC
- Consecutive day counter resets if user misses a day
- All transactions are immutable once recorded
- Consider implementing rate limiting for token operations
- Monitor for token inflation over time
