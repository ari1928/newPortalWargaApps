import { db, handleFirestoreError, OperationType } from './firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { Report, Announcement, GalleryItem, Notification, User, DriveFile } from '../types';
import { INITIAL_REPORTS, INITIAL_ANNOUNCEMENTS, INITIAL_GALLERY } from '../data';

/**
 * Seed initial mock data if collections are currently empty in Firestore
 */
export async function seedInitialData() {
  try {
    const reportsCol = collection(db, 'reports');
    const reportsSnap = await getDocs(reportsCol);
    if (reportsSnap.empty) {
      console.log('Seeding initial reports to Firestore...');
      for (const rep of INITIAL_REPORTS) {
        await setDoc(doc(db, 'reports', rep.id), rep);
      }
    }

    const annCol = collection(db, 'announcements');
    const annSnap = await getDocs(annCol);
    if (annSnap.empty) {
      console.log('Seeding initial announcements to Firestore...');
      for (const ann of INITIAL_ANNOUNCEMENTS) {
        await setDoc(doc(db, 'announcements', ann.id), ann);
      }
    }

    const galCol = collection(db, 'gallery_items');
    const galSnap = await getDocs(galCol);
    if (galSnap.empty) {
      console.log('Seeding initial gallery items to Firestore...');
      for (const gal of INITIAL_GALLERY) {
        await setDoc(doc(db, 'gallery_items', gal.id), gal);
      }
    }
  } catch (error) {
    console.error('Failed to seed initial data to Firestore:', error);
  }
}

// --- Users ---

export async function getUserProfile(uid: string): Promise<User | null> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return snap.data() as User;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

export async function saveUserProfile(user: User): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', user.id);
    await setDoc(userDocRef, user, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.id}`);
  }
}

export function subscribeUsers(onUpdate: (users: User[]) => void) {
  const q = query(collection(db, 'users'));
  return onSnapshot(
    q,
    (snap) => {
      const users: User[] = [];
      snap.forEach((d) => {
        users.push(d.data() as User);
      });
      onUpdate(users);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    }
  );
}

// --- Reports ---

export function subscribeReports(onUpdate: (reports: Report[]) => void) {
  // Sort descending by date/createdAt if desired, but we can do it client side too.
  const q = query(collection(db, 'reports'));
  return onSnapshot(
    q,
    (snap) => {
      const reports: Report[] = [];
      snap.forEach((d) => {
        reports.push(d.data() as Report);
      });
      onUpdate(reports);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
    }
  );
}

export async function createReport(report: Report): Promise<void> {
  try {
    const docRef = doc(db, 'reports', report.id);
    await setDoc(docRef, report);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${report.id}`);
  }
}

export async function updateReport(reportId: string, updates: Partial<Report>): Promise<void> {
  try {
    const docRef = doc(db, 'reports', reportId);
    await updateDoc(docRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function deleteReport(reportId: string): Promise<void> {
  try {
    const docRef = doc(db, 'reports', reportId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reports/${reportId}`);
  }
}

// --- Announcements ---

export function subscribeAnnouncements(onUpdate: (announcements: Announcement[]) => void) {
  const q = query(collection(db, 'announcements'));
  return onSnapshot(
    q,
    (snap) => {
      const announcements: Announcement[] = [];
      snap.forEach((d) => {
        announcements.push(d.data() as Announcement);
      });
      onUpdate(announcements);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'announcements');
    }
  );
}

export async function createAnnouncement(announcement: Announcement): Promise<void> {
  try {
    const docRef = doc(db, 'announcements', announcement.id);
    await setDoc(docRef, announcement);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `announcements/${announcement.id}`);
  }
}

export async function updateAnnouncement(announcementId: string, updates: Partial<Announcement>): Promise<void> {
  try {
    const docRef = doc(db, 'announcements', announcementId);
    await updateDoc(docRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `announcements/${announcementId}`);
  }
}

export async function deleteAnnouncement(announcementId: string): Promise<void> {
  try {
    const docRef = doc(db, 'announcements', announcementId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${announcementId}`);
  }
}

// --- Gallery Items ---

export function subscribeGalleryItems(onUpdate: (items: GalleryItem[]) => void) {
  const q = query(collection(db, 'gallery_items'));
  return onSnapshot(
    q,
    (snap) => {
      const items: GalleryItem[] = [];
      snap.forEach((d) => {
        items.push(d.data() as GalleryItem);
      });
      onUpdate(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'gallery_items');
    }
  );
}

export async function createGalleryItem(item: GalleryItem): Promise<void> {
  try {
    const docRef = doc(db, 'gallery_items', item.id);
    await setDoc(docRef, item);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `gallery_items/${item.id}`);
  }
}

export async function updateGalleryItem(itemId: string, updates: Partial<GalleryItem>): Promise<void> {
  try {
    const docRef = doc(db, 'gallery_items', itemId);
    await updateDoc(docRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gallery_items/${itemId}`);
  }
}

export async function deleteGalleryItem(itemId: string): Promise<void> {
  try {
    const docRef = doc(db, 'gallery_items', itemId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery_items/${itemId}`);
  }
}

// --- Notifications ---

export function subscribeNotifications(userId: string, onUpdate: (notifications: Notification[]) => void) {
  const q = query(collection(db, 'notifications'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const notifications: Notification[] = [];
      snap.forEach((d) => {
        notifications.push(d.data() as Notification);
      });
      onUpdate(notifications);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    }
  );
}

export async function createNotification(notification: Notification): Promise<void> {
  try {
    const docRef = doc(db, 'notifications', notification.id);
    await setDoc(docRef, notification);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notification.id}`);
  }
}

export async function updateNotification(notificationId: string, updates: Partial<Notification>): Promise<void> {
  try {
    const docRef = doc(db, 'notifications', notificationId);
    await updateDoc(docRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function deleteNotification(notificationId: string): Promise<void> {
  try {
    const docRef = doc(db, 'notifications', notificationId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notifications/${notificationId}`);
  }
}

export async function savePublicFilesList(files: DriveFile[]): Promise<void> {
  try {
    const docRef = doc(db, 'config', 'public_files');
    await setDoc(docRef, { files, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Failed to save public files list to Firestore:', error);
  }
}

export function subscribePublicFiles(onUpdate: (files: DriveFile[]) => void) {
  const docRef = doc(db, 'config', 'public_files');
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        onUpdate(data.files || []);
      } else {
        onUpdate([]);
      }
    },
    (error) => {
      console.error('Failed to subscribe to public files:', error);
    }
  );
}

