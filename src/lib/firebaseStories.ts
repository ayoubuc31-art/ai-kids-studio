import { db } from './firebase';
import { doc, setDoc, getDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { StoryProject, ExportedVideoEntry } from '../types';

/**
 * Auto-saves a story project to Firestore in the 'stories' collection.
 * Returns the story with updated savedToFirebase flag and lastSavedAt timestamp.
 */
export async function saveStoryToFirebase(story: StoryProject, userId?: string): Promise<StoryProject> {
  const now = Date.now();
  const updatedStory: StoryProject = {
    ...story,
    userId: userId || story.userId || 'anonymous_user',
    updatedAt: now,
    lastSavedAt: now,
    savedToFirebase: true,
  };

  try {
    const storyDocRef = doc(db, 'stories', story.id);
    // Sanitize any undefined values for firestore compatibility
    const cleanData = JSON.parse(JSON.stringify(updatedStory));
    await setDoc(storyDocRef, cleanData, { merge: true });
    console.log(`Story ${story.id} successfully auto-saved to Firebase Firestore.`);
    return updatedStory;
  } catch (err) {
    console.warn(`Firestore save error for story ${story.id} (falling back to LocalStorage):`, err);
    // Return with savedToFirebase false if offline or permission denied
    return {
      ...story,
      updatedAt: now,
      savedToFirebase: false,
    };
  }
}

/**
 * Saves exported video details to Firestore in the 'exported_videos' collection.
 */
export async function saveExportedVideoToFirebase(video: ExportedVideoEntry, userId?: string): Promise<boolean> {
  try {
    const cleanVideo = JSON.parse(JSON.stringify({ ...video, userId: userId || 'anonymous_user' }));
    await setDoc(doc(db, 'exported_videos', video.id), cleanVideo, { merge: true });
    console.log(`Video export ${video.id} saved to Firebase Firestore.`);
    return true;
  } catch (err) {
    console.warn('Failed to save exported video to Firebase:', err);
    return false;
  }
}

/**
 * Fetches exported video history from Firestore.
 */
export async function fetchExportedVideosFromFirebase(userId?: string): Promise<ExportedVideoEntry[]> {
  try {
    const q = query(collection(db, 'exported_videos'), where('userId', '==', userId || 'anonymous_user'));
    const querySnapshot = await getDocs(q);
    const videos: ExportedVideoEntry[] = [];
    querySnapshot.forEach((docSnap) => {
      videos.push(docSnap.data() as ExportedVideoEntry);
    });
    return videos.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (err) {
    console.warn('Failed to fetch exported videos from Firebase:', err);
    return [];
  }
}

/**
 * Deletes an exported video record from Firestore.
 */
export async function deleteExportedVideoFromFirebase(videoId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'exported_videos', videoId));
    return true;
  } catch (err) {
    console.warn(`Failed to delete exported video ${videoId}:`, err);
    return false;
  }
}

/**
 * Fetches user stories from Firestore.
 */
export async function fetchUserStoriesFromFirebase(userId: string): Promise<StoryProject[]> {
  if (!userId) return [];
  try {
    const q = query(collection(db, 'stories'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const stories: StoryProject[] = [];
    querySnapshot.forEach((docSnap) => {
      stories.push(docSnap.data() as StoryProject);
    });
    return stories.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (err) {
    console.warn('Failed to fetch stories from Firebase Firestore:', err);
    return [];
  }
}

/**
 * Deletes a story project from Firestore.
 */
export async function deleteStoryFromFirebase(storyId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'stories', storyId));
    return true;
  } catch (err) {
    console.warn(`Failed to delete story ${storyId} from Firestore:`, err);
    return false;
  }
}
