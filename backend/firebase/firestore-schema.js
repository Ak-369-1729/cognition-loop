// Firebase configuration

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
};

// Firestore schema documentation
const firestoreSchema = {
    Users: {
        uid: String, // Unique user identifier
        displayName: String, // User's display name
        email: String, // User's email address
        createdAt: Date, // Timestamp of user creation
        updatedAt: Date, // Timestamp of last update
    },
    Posts: {
        postId: String, // Unique post identifier
        userId: String, // Reference to Users uid
        content: String, // Post content
        createdAt: Date, // Timestamp of post creation
        updatedAt: Date, // Timestamp of last update
        likes: Number, // Count of likes
    },
    Comments: {
        commentId: String, // Unique comment identifier
        postId: String, // Reference to Posts postId
        userId: String, // Reference to Users uid
        content: String, // Comment content
        createdAt: Date, // Timestamp of comment creation
        updatedAt: Date, // Timestamp of last update
    },
};

export { firebaseConfig, firestoreSchema };