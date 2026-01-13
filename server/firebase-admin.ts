import * as admin from "firebase-admin";

let db: admin.firestore.Firestore;

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (!serviceAccountKey) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set. " +
        "This is required for server-side Firebase operations (Netlify functions, server routes).",
    );
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountKey);

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
    });
  } catch (error) {
    throw new Error(
      `Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

db = admin.firestore();

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
export { db };
export default admin;
