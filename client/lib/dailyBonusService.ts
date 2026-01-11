import { db } from "./firebase";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { addTokens } from "./tokenService";

interface DailyBonusRecord {
  userId: string;
  lastBonusDate: Date;
  totalBonusEarned: number;
  consecutiveDays: number;
}

const DAILY_BONUS_AMOUNT = 5; // tokens per day
const DAILY_BONUS_COLLECTION = "dailyBonuses";

/**
 * Get user's daily bonus record
 */
export async function getDailyBonusRecord(
  userId: string,
): Promise<DailyBonusRecord | null> {
  try {
    const docRef = doc(db, DAILY_BONUS_COLLECTION, userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        ...data,
        lastBonusDate: data.lastBonusDate?.toDate?.() || new Date(),
      } as DailyBonusRecord;
    }
    return null;
  } catch (error) {
    console.error("Error fetching daily bonus record:", error);
    return null;
  }
}

/**
 * Check if user is eligible for daily bonus and claim it
 */
export async function claimDailyBonus(userId: string): Promise<{
  claimed: boolean;
  amount: number;
  message: string;
  nextBonusTime?: Date;
}> {
  try {
    const record = await getDailyBonusRecord(userId);
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    // If no record exists, create one and give bonus
    if (!record) {
      const newRecord: DailyBonusRecord = {
        userId,
        lastBonusDate: now,
        totalBonusEarned: DAILY_BONUS_AMOUNT,
        consecutiveDays: 1,
      };

      const docRef = doc(db, DAILY_BONUS_COLLECTION, userId);
      await setDoc(docRef, {
        ...newRecord,
        lastBonusDate: Timestamp.now(),
      });

      // Add tokens to wallet
      await addTokens(
        userId,
        DAILY_BONUS_AMOUNT,
        "Daily login bonus",
      );

      return {
        claimed: true,
        amount: DAILY_BONUS_AMOUNT,
        message: "Daily bonus claimed!",
      };
    }

    // Check if already claimed today
    const lastBonusDate = new Date(
      record.lastBonusDate.getFullYear(),
      record.lastBonusDate.getMonth(),
      record.lastBonusDate.getDate(),
    );

    if (lastBonusDate.getTime() === today.getTime()) {
      // Already claimed today
      const nextBonusTime = new Date(today);
      nextBonusTime.setDate(nextBonusTime.getDate() + 1);

      return {
        claimed: false,
        amount: 0,
        message: "You already claimed your bonus today",
        nextBonusTime,
      };
    }

    // Eligible for bonus - check for consecutive days
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isConsecutive =
      lastBonusDate.getTime() === yesterday.getTime();
    const newConsecutiveDays = isConsecutive
      ? record.consecutiveDays + 1
      : 1;

    // Update record
    const docRef = doc(db, DAILY_BONUS_COLLECTION, userId);
    await setDoc(docRef, {
      userId,
      lastBonusDate: Timestamp.now(),
      totalBonusEarned:
        record.totalBonusEarned + DAILY_BONUS_AMOUNT,
      consecutiveDays: newConsecutiveDays,
    });

    // Add tokens to wallet
    await addTokens(
      userId,
      DAILY_BONUS_AMOUNT,
      `Daily login bonus (Day ${newConsecutiveDays})`,
    );

    return {
      claimed: true,
      amount: DAILY_BONUS_AMOUNT,
      message: `Daily bonus claimed! Day ${newConsecutiveDays}`,
    };
  } catch (error) {
    console.error("Error claiming daily bonus:", error);
    return {
      claimed: false,
      amount: 0,
      message: "Failed to claim bonus",
    };
  }
}

/**
 * Get time remaining until next bonus (in ms)
 */
export function getTimeUntilNextBonus(): number {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  return Math.max(0, tomorrow.getTime() - now.getTime());
}

/**
 * Format time remaining as readable string
 */
export function formatTimeUntilBonus(): string {
  const ms = getTimeUntilNextBonus();
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
