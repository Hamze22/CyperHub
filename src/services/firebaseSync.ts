import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CertificateItem,
  CommunityPost,
  LabUserProgress,
  UserProfile,
} from '../types';
import { getSkillRankFromXP } from '../utils/labStorage';

export interface SyncedUserState {
  profile?: Partial<UserProfile>;
  enrolledCourseIds?: string[];
  completedLessonIds?: string[];
  completedLabIds?: string[];
  activeLabIds?: string[];
  quizScores?: Record<string, number>;
  certificates?: CertificateItem[];
}

export interface LeaderboardEntryRemote {
  uid: string;
  name: string;
  country: string;
  xp: number;
  solved: number;
  rankLabel: string;
}

export async function saveUserStateToFirestore(
  uid: string,
  user: UserProfile,
  state: {
    enrolledCourseIds: string[];
    completedLessonIds: string[];
    completedLabIds: string[];
    activeLabIds: string[];
    quizScores: Record<string, number>;
    certificates: CertificateItem[];
  }
): Promise<void> {
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        fullName: user.fullName.slice(0, 120),
        username: user.username.slice(0, 60),
        country: user.country.slice(0, 80),
        bio: user.bio.slice(0, 500),
        experienceLevel: user.experienceLevel,
        learningInterest: user.learningInterest.slice(0, 120),
        skills: user.skills.slice(0, 20),
        membership: user.membership,
        enrolledCourseIds: state.enrolledCourseIds.slice(0, 100),
        completedLessonIds: state.completedLessonIds.slice(0, 500),
        completedLabIds: state.completedLabIds.slice(0, 100),
        activeLabIds: state.activeLabIds.slice(0, 100),
        quizScores: state.quizScores,
        certificates: state.certificates.slice(0, 100),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    await setDoc(
      doc(db, 'users', uid, 'private', 'info'),
      {
        uid,
        email: user.email.slice(0, 160),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath || privatePath);
  }
}

export async function fetchUserStateFromFirestore(
  uid: string
): Promise<SyncedUserState | null> {
  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();

    let emailFromPrivate: string | undefined;
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (privSnap.exists() && typeof privSnap.data().email === 'string') {
        emailFromPrivate = privSnap.data().email;
      }
    } catch {
      // Private doc optional if created before split
    }

    return {
      profile: {
        id: uid,
        fullName: typeof data.fullName === 'string' ? data.fullName : undefined,
        username: typeof data.username === 'string' ? data.username : undefined,
        email: emailFromPrivate,
        country: typeof data.country === 'string' ? data.country : undefined,
        bio: typeof data.bio === 'string' ? data.bio : undefined,
        experienceLevel: data.experienceLevel,
        learningInterest:
          typeof data.learningInterest === 'string' ? data.learningInterest : undefined,
        skills: Array.isArray(data.skills) ? data.skills : undefined,
        membership: data.membership === 'Premium' ? 'Premium' : 'Free',
      },
      enrolledCourseIds: Array.isArray(data.enrolledCourseIds)
        ? data.enrolledCourseIds
        : undefined,
      completedLessonIds: Array.isArray(data.completedLessonIds)
        ? data.completedLessonIds
        : undefined,
      completedLabIds: Array.isArray(data.completedLabIds) ? data.completedLabIds : undefined,
      activeLabIds: Array.isArray(data.activeLabIds) ? data.activeLabIds : undefined,
      quizScores:
        data.quizScores && typeof data.quizScores === 'object' ? data.quizScores : undefined,
      certificates: Array.isArray(data.certificates) ? data.certificates : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}

export async function saveLabProgressToFirestore(
  uid: string,
  progress: LabUserProgress,
  displayName: string,
  country: string
): Promise<void> {
  const progressPath = `labProgress/${uid}`;
  try {
    await setDoc(
      doc(db, 'labProgress', uid),
      {
        uid,
        xp: progress.xp,
        streakDays: progress.streakDays,
        lastActiveDate: progress.lastActiveDate,
        completedLabIds: progress.completedLabIds.slice(0, 100),
        completedMissionIds: progress.completedMissionIds,
        passedAssessments: progress.passedAssessments.slice(0, 100),
        earnedBadgeIds: progress.earnedBadgeIds.slice(0, 100),
        dailyChallengeCompletedDate: progress.dailyChallengeCompletedDate,
        weeklyCompletedCount: progress.weeklyCompletedCount,
        simulatorResetCounters: progress.simulatorResetCounters,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    const rankInfo = getSkillRankFromXP(progress.xp);
    await setDoc(
      doc(db, 'leaderboard', uid),
      {
        uid,
        name: displayName.slice(0, 80),
        country: (country || 'SO').slice(0, 24),
        xp: progress.xp,
        solved: progress.completedLabIds.length,
        rankLabel: rankInfo.rank,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, progressPath);
  }
}

export async function fetchLabProgressFromFirestore(
  uid: string
): Promise<LabUserProgress | null> {
  const progressPath = `labProgress/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'labProgress', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      xp: typeof data.xp === 'number' ? data.xp : 0,
      streakDays: typeof data.streakDays === 'number' ? data.streakDays : 1,
      lastActiveDate:
        typeof data.lastActiveDate === 'string'
          ? data.lastActiveDate
          : new Date().toISOString().slice(0, 10),
      completedLabIds: Array.isArray(data.completedLabIds) ? data.completedLabIds : [],
      completedMissionIds:
        data.completedMissionIds && typeof data.completedMissionIds === 'object'
          ? data.completedMissionIds
          : {},
      passedAssessments: Array.isArray(data.passedAssessments) ? data.passedAssessments : [],
      earnedBadgeIds: Array.isArray(data.earnedBadgeIds) ? data.earnedBadgeIds : [],
      dailyChallengeCompletedDate:
        typeof data.dailyChallengeCompletedDate === 'string'
          ? data.dailyChallengeCompletedDate
          : null,
      weeklyCompletedCount:
        typeof data.weeklyCompletedCount === 'number' ? data.weeklyCompletedCount : 0,
      simulatorResetCounters:
        data.simulatorResetCounters && typeof data.simulatorResetCounters === 'object'
          ? data.simulatorResetCounters
          : {},
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, progressPath);
  }
}

export async function fetchLeaderboardFromFirestore(): Promise<LeaderboardEntryRemote[]> {
  const path = 'leaderboard';
  try {
    const q = query(collection(db, path), orderBy('xp', 'desc'), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        name: typeof data.name === 'string' ? data.name : 'Learner',
        country: typeof data.country === 'string' ? data.country : 'SO',
        xp: typeof data.xp === 'number' ? data.xp : 0,
        solved: typeof data.solved === 'number' ? data.solved : 0,
        rankLabel: typeof data.rankLabel === 'string' ? data.rankLabel : 'Beginner',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCommunityPostToFirestore(
  uid: string,
  post: CommunityPost
): Promise<void> {
  const path = `communityPosts/${post.id}`;
  try {
    await setDoc(doc(db, 'communityPosts', post.id), {
      ...post,
      authorId: uid,
      createdAtServer: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCommunityPostsFromFirestore(): Promise<CommunityPost[]> {
  const path = 'communityPosts';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAtServer', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorId: typeof data.authorId === 'string' ? data.authorId : '',
        authorName: typeof data.authorName === 'string' ? data.authorName : 'CyberHub Member',
        authorUsername: typeof data.authorUsername === 'string' ? data.authorUsername : 'member',
        authorAvatar:
          typeof data.authorAvatar === 'string'
            ? data.authorAvatar
            : '/src/assets/images/avatar_cyber_user_1794945378440.jpg',
        authorRole: typeof data.authorRole === 'string' ? data.authorRole : 'Member',
        authorCountry: typeof data.authorCountry === 'string' ? data.authorCountry : 'Somalia',
        type: data.type || 'Discussion',
        category: typeof data.category === 'string' ? data.category : 'General',
        tags: Array.isArray(data.tags) ? data.tags : [],
        title: typeof data.title === 'string' ? data.title : '',
        content: typeof data.content === 'string' ? data.content : '',
        codeSnippet: typeof data.codeSnippet === 'string' ? data.codeSnippet : undefined,
        imagePreview: typeof data.imagePreview === 'string' ? data.imagePreview : undefined,
        createdAt: typeof data.createdAt === 'string' ? data.createdAt : 'Dhawaan',
        likes: typeof data.likes === 'number' ? data.likes : 0,
        likedByMe: false,
        bookmarkedByMe: false,
        comments: Array.isArray(data.comments) ? data.comments : [],
        shares: typeof data.shares === 'number' ? data.shares : 0,
      } as CommunityPost;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
