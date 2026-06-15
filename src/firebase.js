import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  orderBy, 
  serverTimestamp,
  getDocs
} from 'firebase/firestore';

// Fallback mock data when firebase is not initialized
const MOCK_PROFILES = [
  // Hiring Mode Profiles (💼)
  {
    uid: "mock_hiring_1",
    name: "Sarah Jenkins",
    title: "Senior Product Designer",
    company: "DesignCo",
    bio: "Ex-Stripe Lead Designer. Passionate about building robust design systems and accessible user interfaces. Looking for remote senior roles.",
    currentMode: "hiring",
    roleType: "candidate",
    skills: ["Figma", "Design Systems", "Tailwind CSS", "React", "UX Research"],
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    linkedin: "https://linkedin.com/in/sarah-jenkins-demo",
    artifacts: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1581291518655-9523c932bfcf?w=600",
        caption: "Fintech Dashboard - Figma Design System Layout"
      },
      {
        type: "link",
        url: "https://figma.com/@sarah-fintech-system",
        caption: "View full Figma community file"
      }
    ],
    willLikeBack: true
  },
  {
    uid: "mock_hiring_2",
    name: "Devon Miller",
    title: "Engineering Manager",
    company: "HyperScale Corp",
    bio: "We are scaling our core platform team! Looking for senior full-stack React/Node engineers who love building developers tools. High equity + competitive compensation.",
    currentMode: "hiring",
    roleType: "employer",
    skills: ["React", "Node.js", "Kubernetes", "GraphQL", "AWS"],
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    linkedin: "https://linkedin.com/in/devon-miller-demo",
    artifacts: [
      {
        type: "text",
        url: "https://github.com/hyperscale/careers",
        caption: "Tech Stack: React, Vite, Tailwind CSS, NestJS, Postgres, K8s on AWS. 30-person distributed team."
      },
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600",
        caption: "Our HQ Collaborative Workspace"
      }
    ],
    willLikeBack: true
  },
  {
    uid: "mock_hiring_3",
    name: "Alex Rivera",
    title: "Staff Frontend Engineer",
    company: "OpenSource Lab",
    bio: "Creator of CSS-Glow. I build hyper-fast React frameworks. Looking for roles at developer-first startups.",
    currentMode: "hiring",
    roleType: "candidate",
    skills: ["Next.js", "Webpack", "Tailwind CSS", "TypeScript", "Performance"],
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    linkedin: "https://linkedin.com/in/alex-rivera-demo",
    artifacts: [
      {
        type: "text",
        url: "https://github.com/alexrivera/css-glow",
        caption: "// CSS-Glow Compiler Core\nexport function compileGlow(css, config) {\n  const shadowRadius = config.blur || 10;\n  return css.replace(/glow\\((.*?)\\)/g, (match, color) => {\n    return `box-shadow: 0 0 ${shadowRadius}px ${color};`;\n  });\n}"
      }
    ],
    willLikeBack: false
  },

  // Casual Coffee Profiles (☕)
  {
    uid: "mock_coffee_1",
    name: "Elena Rostova",
    title: "AI Researcher",
    company: "NeuroNet Labs",
    bio: "Working on low-latency agent architectures. Love discussing multi-agent workflows, prompt routing, and vector search over coffee.",
    currentMode: "coffee",
    skills: ["Python", "LLMs", "Vector DBs", "RAG", "PyTorch"],
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    linkedin: "https://linkedin.com/in/elena-rostova-demo",
    artifacts: [
      {
        type: "text",
        url: "https://arxiv.org/abs/neuro-routing",
        caption: "Proposed Architecture: High-speed semantic routing layer that forwards queries dynamically based on vector distances rather than parsing keywords."
      },
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600",
        caption: "Visualizing 2D projections of model attention maps"
      }
    ],
    willLikeBack: true
  },
  {
    uid: "mock_coffee_2",
    name: "Marcus Vance",
    title: "VP of Product",
    company: "Finly",
    bio: "Grew Finly from $0 to $50M ARR. Happy to mentor product managers, talk growth loops, or share stories of breaking things at scale.",
    currentMode: "coffee",
    skills: ["Product Strategy", "Growth Loops", "Retention", "Analytics"],
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150",
    linkedin: "https://linkedin.com/in/marcus-vance-demo",
    artifacts: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600",
        caption: "Slide: Growth Loops vs. Traditional Funnels"
      }
    ],
    willLikeBack: true
  },

  // Co-Founder Profiles (🚀)
  {
    uid: "mock_founder_1",
    name: "Kenji Sato",
    title: "Full-Stack Dev / Ex-CTO",
    company: "SaaS Rocket",
    bio: "Third-time builder. I can bootstrap an MVP in 2 weeks. Looking for a growth/marketing-oriented co-founder to launch a developer tool in the API testing space.",
    currentMode: "cofounder",
    skills: ["React", "Go", "Postgres", "Redis", "SaaS Architecture"],
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    linkedin: "https://linkedin.com/in/kenji-sato-demo",
    artifacts: [
      {
        type: "text",
        url: "https://github.com/kenji/mock-api-engine",
        caption: "// Go Mock engine\ntype Route struct {\n\tPath     string\n\tMethod   string\n\tResponse map[string]interface{}\n}\n\nfunc (r *Route) Serve(w http.ResponseWriter) {\n\tjson.NewEncoder(w).Encode(r.Response)\n}"
      },
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
        caption: "Early UI Mockup of the API Workspace"
      }
    ],
    willLikeBack: true
  },
  {
    uid: "mock_founder_2",
    name: "Sophia Chen",
    title: "Growth Marketer & Ops",
    company: "Founder Academy",
    bio: "Ex-Uber Growth Lead. Expert in cold acquisition, performance marketing, and community building. Looking for a technical co-founder to build a creator economy tool.",
    currentMode: "cofounder",
    skills: ["Performance Marketing", "SEO", "Ops", "B2B Sales", "SQL"],
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
    linkedin: "https://linkedin.com/in/sophia-chen-demo",
    artifacts: [
      {
        type: "text",
        url: "https://notion.so/sophia/creator-mvp-prd",
        caption: "PRD Summary: Micro-sponsorship platform connecting indie builders directly with Newsletter writers. Validated with 250 pre-registrations on landing page."
      }
    ],
    willLikeBack: true
  }
];

// Firebase configurations
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isRealFirebase = !!(firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY");

let app;
let auth;
let db;

if (isRealFirebase) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    console.log("Firebase initialized successfully in Real Mode.");
  } catch (error) {
    console.error("Firebase initialization failed, falling back to Demo Mode:", error);
  }
} else {
  console.log("Firebase credentials not configured. Running Swipe in Demo Mode (Local Storage + Simulated Users).");
}

// Global Demo State (if running in mock mode)
class DemoFirebaseService {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem('swipe_user')) || null;
    this.interactions = JSON.parse(localStorage.getItem('swipe_interactions')) || {};
    this.matches = JSON.parse(localStorage.getItem('swipe_matches')) || [];
    this.messages = JSON.parse(localStorage.getItem('swipe_messages')) || [];
    this.sentOtps = JSON.parse(localStorage.getItem('swipe_otps')) || {};
    this.authListeners = [];
    this.matchesListeners = [];
    this.messagesListeners = [];
  }

  saveState() {
    localStorage.setItem('swipe_user', JSON.stringify(this.currentUser));
    localStorage.setItem('swipe_interactions', JSON.stringify(this.interactions));
    localStorage.setItem('swipe_matches', JSON.stringify(this.matches));
    localStorage.setItem('swipe_messages', JSON.stringify(this.messages));
    localStorage.setItem('swipe_otps', JSON.stringify(this.sentOtps));
  }

  // Auth implementation
  subscribeToAuth(callback) {
    this.authListeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.authListeners = this.authListeners.filter(c => c !== callback);
    };
  }

  notifyAuth() {
    this.authListeners.forEach(c => c(this.currentUser));
  }

  // OTP auth simulation
  sendOTP(identifier) {
    // Generate a 6-digit OTP code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.sentOtps[identifier] = code;
    this.saveState();
    
    // Alert the code to the screen for ease of use in demo mode
    alert(`[Swipe OTP Dispatch]\nYour 6-digit verification code is: ${code}\n(This is displayed automatically for local testing)`);
    
    console.log(`Generated OTP code for ${identifier}: ${code}`);
    return true;
  }

  verifyOTP(identifier, code) {
    const activeCode = this.sentOtps[identifier];
    if (activeCode && activeCode === code.trim()) {
      delete this.sentOtps[identifier];
      
      // Determine user credentials
      const name = identifier.split('@')[0].replace(/[^a-zA-Z]/g, '');
      const cleanName = name ? name.charAt(0).toUpperCase() + name.slice(1) : "Builder";
      
      this.currentUser = {
        uid: "user_" + identifier.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase(),
        email: identifier.includes('@') ? identifier : `${name || 'user'}@mobile-otp.com`,
        phone: identifier.includes('@') ? '' : identifier,
        name: cleanName,
        title: "Creator",
        company: "Swipe Builder",
        bio: "Seeking connections in Swipe",
        skills: ["React", "Tailwind CSS"],
        currentMode: "hiring",
        roleType: "candidate",
        linkedin: "https://linkedin.com",
        artifacts: [
          { type: "link", url: "https://github.com", caption: "My workspace repos" }
        ],
        isOnboarded: false
      };

      // Check if profile already exists in local storage
      const savedProfiles = JSON.parse(localStorage.getItem('swipe_mock_profiles')) || {};
      if (savedProfiles[this.currentUser.uid]) {
        this.currentUser = savedProfiles[this.currentUser.uid];
      }

      this.saveState();
      this.notifyAuth();
      return this.currentUser;
    } else {
      throw new Error("Invalid verification OTP code. Please check and try again.");
    }
  }

  async loginWithGoogle() {
    return this.verifyOTP("google.user@example.com", "123456"); // Stubs Google as OTP auto login
  }

  async logout() {
    this.currentUser = null;
    this.saveState();
    this.notifyAuth();
  }

  async saveProfile(profileData) {
    if (!this.currentUser) return;
    this.currentUser = {
      ...this.currentUser,
      ...profileData,
      isOnboarded: true
    };
    
    // Save to global list of user profiles
    const savedProfiles = JSON.parse(localStorage.getItem('swipe_mock_profiles')) || {};
    savedProfiles[this.currentUser.uid] = this.currentUser;
    localStorage.setItem('swipe_mock_profiles', JSON.stringify(savedProfiles));

    this.saveState();
    this.notifyAuth();
    return this.currentUser;
  }

  async fetchSwipePool(mode) {
    if (!this.currentUser) return [];

    // Filter out already swiped users in this mode
    return MOCK_PROFILES.filter(p => {
      // Must match chosen pool mode
      if (p.currentMode !== mode) return false;
      // Cannot swipe on oneself
      if (p.uid === this.currentUser.uid) return false;
      
      // Check if interaction already exists
      const interactionKey = `${this.currentUser.uid}_to_${p.uid}_${mode}`;
      return !this.interactions[interactionKey];
    });
  }

  async recordSwipe(targetUid, mode, type, onMatchCallback = () => {}) {
    if (!this.currentUser) return;
    
    const interactionKey = `${this.currentUser.uid}_to_${targetUid}_${mode}`;
    this.interactions[interactionKey] = {
      fromUid: this.currentUser.uid,
      toUid: targetUid,
      mode: mode,
      type: type,
      createdAt: Date.now()
    };
    
    this.saveState();

    // If it's a like, check if the other user liked us back
    if (type === 'like') {
      const targetUser = MOCK_PROFILES.find(p => p.uid === targetUid);
      
      // Check if user has already swiped right on us, OR if they are a mock profile that is programmed to like back
      const matchKey = `${targetUid}_to_${this.currentUser.uid}_${mode}`;
      const hasMutualLike = this.interactions[matchKey]?.type === 'like' || (targetUser && targetUser.willLikeBack);

      if (hasMutualLike) {
        // Create match
        const newMatch = {
          matchId: `match_${Date.now()}_${targetUid}`,
          users: [this.currentUser.uid, targetUid],
          mode: mode,
          createdAt: Date.now(),
          hasInteracted: false,
          status: "active"
        };
        
        this.matches.push(newMatch);
        this.saveState();
        this.notifyMatches();

        // Trigger mutual match modal
        onMatchCallback(newMatch, targetUser);

        // Pre-populate a welcoming mock message from the user who swiped back
        setTimeout(() => {
          this.sendMockSystemGreeting(newMatch.matchId, targetUser);
        }, 3000);
      }
    }
  }

  sendMockSystemGreeting(matchId, targetUser) {
    const greetingText = targetUser.currentMode === 'hiring' 
      ? `Hey! I saw your artifact and love your work. Let's schedule a call to talk about opportunities.`
      : targetUser.currentMode === 'coffee'
      ? `Hi! Great to connect with you. Let's grab coffee and talk shop!`
      : `Hey there! Your co-founder artifact looks really promising. Tell me more about what you're building!`;

    const newMsg = {
      messageId: `msg_${Date.now()}`,
      matchId: matchId,
      senderUid: targetUser.uid,
      text: greetingText,
      createdAt: Date.now()
    };
    this.messages.push(newMsg);
    
    // Update match state showing interaction has occurred (thus disabling the 72-hour timer)
    const matchIdx = this.matches.findIndex(m => m.matchId === matchId);
    if (matchIdx !== -1) {
      this.matches[matchIdx].hasInteracted = true;
    }
    
    this.saveState();
    this.notifyMessages(matchId);
    this.notifyMatches();
  }

  // Matches Subscription
  subscribeToMatches(callback) {
    this.matchesListeners.push(callback);
    // filter matches for current user
    const userMatches = this.getFilteredMatches();
    callback(userMatches);
    return () => {
      this.matchesListeners = this.matchesListeners.filter(c => c !== callback);
    };
  }

  notifyMatches() {
    const userMatches = this.getFilteredMatches();
    this.matchesListeners.forEach(c => c(userMatches));
  }

  getFilteredMatches() {
    if (!this.currentUser) return [];
    
    const userMatches = this.matches.filter(m => m.users.includes(this.currentUser.uid));
    
    // Map with profile details
    return userMatches.map(m => {
      const partnerUid = m.users.find(uid => uid !== this.currentUser.uid);
      const partnerProfile = MOCK_PROFILES.find(p => p.uid === partnerUid) || {
        uid: partnerUid,
        name: "Anonymous User",
        title: "Builder",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
        linkedin: "https://linkedin.com",
        skills: []
      };

      // Check if match has expired
      const seventyTwoHoursMs = 72 * 60 * 60 * 1000;
      const isExpired = !m.hasInteracted && (Date.now() - m.createdAt > seventyTwoHoursMs);
      
      return {
        ...m,
        partner: partnerProfile,
        isExpired: isExpired || m.status === 'expired'
      };
    });
  }

  async markMatchExpired(matchId) {
    const matchIdx = this.matches.findIndex(m => m.matchId === matchId);
    if (matchIdx !== -1) {
      this.matches[matchIdx].status = 'expired';
      this.saveState();
      this.notifyMatches();
    }
  }

  // Messages Subscription
  subscribeToMessages(matchId, callback) {
    this.messagesListeners.push({ matchId, callback });
    const filtered = this.messages.filter(m => m.matchId === matchId);
    callback(filtered);
    return () => {
      this.messagesListeners = this.messagesListeners.filter(item => item.callback !== callback);
    };
  }

  notifyMessages(matchId) {
    const matchedListeners = this.messagesListeners.filter(item => item.matchId === matchId);
    const filtered = this.messages.filter(m => m.matchId === matchId);
    matchedListeners.forEach(item => item.callback(filtered));
  }

  async sendMessage(matchId, text) {
    if (!this.currentUser) return;
    const newMsg = {
      messageId: `msg_${Date.now()}`,
      matchId: matchId,
      senderUid: this.currentUser.uid,
      text: text,
      createdAt: Date.now()
    };
    this.messages.push(newMsg);

    // Update match state showing interaction has occurred (thus disabling the 72-hour timer)
    const matchIdx = this.matches.findIndex(m => m.matchId === matchId);
    if (matchIdx !== -1) {
      this.matches[matchIdx].hasInteracted = true;
    }

    this.saveState();
    this.notifyMessages(matchId);
    this.notifyMatches();
  }
}

const demoService = new DemoFirebaseService();

// Export unified wrapper
export const isDemoMode = !isRealFirebase;

export const authActions = {
  subscribeToAuth: (callback) => {
    if (isDemoMode) return demoService.subscribeToAuth(callback);
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user doc
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          callback({ uid: firebaseUser.uid, email: firebaseUser.email, ...userSnap.data() });
        } else {
          callback({ uid: firebaseUser.uid, email: firebaseUser.email, isOnboarded: false });
        }
      } else {
        callback(null);
      }
    });
  },

  // Refactored OTP auth flows
  sendOTP: async (identifier) => {
    if (isDemoMode) return demoService.sendOTP(identifier);
    
    // Stub for Real Firebase Phone Auth or Email Link auth
    console.log(`Real Firebase: Dispatching OTP to ${identifier}`);
    alert(`[Real Firebase Simulation]\nVerification OTP code dispatched to ${identifier} (Check Firebase console). Use code: 777777`);
    return true;
  },

  verifyOTP: async (identifier, code) => {
    if (isDemoMode) return demoService.verifyOTP(identifier, code);
    
    // Stub for Real Firebase Verification
    if (code.trim() === "777777") {
      // Simulate real user state return
      return {
        uid: "firebase_user_" + identifier.replace(/[^a-zA-Z0-9]/g, '_'),
        email: identifier.includes('@') ? identifier : 'user@firebase-otp.com',
        isOnboarded: false
      };
    } else {
      throw new Error("Invalid verification code. Please use code 777777.");
    }
  },

  loginWithGoogle: async () => {
    if (isDemoMode) return demoService.loginWithGoogle();
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    return userCredential.user;
  },

  logout: async () => {
    if (isDemoMode) return demoService.logout();
    await signOut(auth);
  },

  saveProfile: async (uid, profileData) => {
    if (isDemoMode) return demoService.saveProfile(profileData);
    const userRef = doc(db, 'users', uid);
    const data = { ...profileData, isOnboarded: true };
    await setDoc(userRef, data, { merge: true });
    return data;
  }
};

export const swipeActions = {
  fetchSwipePool: async (currentUid, mode) => {
    if (isDemoMode) return demoService.fetchSwipePool(mode);
    
    // Get all user's interactions in this mode
    const interactionsRef = collection(db, 'interactions');
    const q = query(
      interactionsRef, 
      where('fromUid', '==', currentUid), 
      where('mode', '==', mode)
    );
    const querySnap = await getDocs(q);
    const swipedUids = new Set();
    querySnap.forEach(docSnap => {
      swipedUids.add(docSnap.data().toUid);
    });

    // Query profiles in matching mode
    const usersRef = collection(db, 'users');
    const usersQ = query(usersRef, where('currentMode', '==', mode));
    const usersSnap = await getDocs(usersQ);
    const pool = [];
    usersSnap.forEach(docSnap => {
      const data = docSnap.data();
      if (docSnap.id !== currentUid && !swipedUids.has(docSnap.id)) {
        pool.push({ uid: docSnap.id, ...data });
      }
    });
    return pool;
  },

  recordSwipe: async (currentUid, targetUid, mode, type, onMatchCallback = () => {}) => {
    if (isDemoMode) {
      return demoService.recordSwipe(targetUid, mode, type, onMatchCallback);
    }

    const interactionId = `${currentUid}_to_${targetUid}_${mode}`;
    const interactionRef = doc(db, 'interactions', interactionId);
    
    await setDoc(interactionRef, {
      fromUid: currentUid,
      toUid: targetUid,
      mode: mode,
      type: type,
      createdAt: serverTimestamp()
    });

    if (type === 'like') {
      // Check if target liked us back
      const reverseId = `${targetUid}_to_${currentUid}_${mode}`;
      const reverseRef = doc(db, 'interactions', reverseId);
      const reverseSnap = await getDoc(reverseRef);

      if (reverseSnap.exists() && reverseSnap.data().type === 'like') {
        // We have a mutual match!
        const matchId = `match_${Date.now()}_${targetUid}`;
        const matchRef = doc(db, 'matches', matchId);
        
        const newMatch = {
          matchId: matchId,
          users: [currentUid, targetUid],
          mode: mode,
          createdAt: Date.now(),
          hasInteracted: false,
          status: "active"
        };
        
        await setDoc(matchRef, newMatch);

        // Fetch partner profile to show user
        const partnerSnap = await getDoc(doc(db, 'users', targetUid));
        const partnerData = partnerSnap.exists() ? partnerSnap.data() : { name: "Anonymous Builder" };
        
        onMatchCallback(newMatch, { uid: targetUid, ...partnerData });
      }
    }
  }
};

export const chatActions = {
  subscribeToMatches: (currentUid, callback) => {
    if (isDemoMode) return demoService.subscribeToMatches(callback);

    const matchesRef = collection(db, 'matches');
    const q = query(matchesRef, where('users', 'array-contains', currentUid));

    return onSnapshot(q, async (querySnap) => {
      const list = [];
      for (const docSnap of querySnap.docs) {
        const m = docSnap.data();
        const partnerUid = m.users.find(uid => uid !== currentUid);
        
        // Fetch partner profile
        const partnerSnap = await getDoc(doc(db, 'users', partnerUid));
        const partner = partnerSnap.exists() ? partnerSnap.data() : { name: "Anonymous Builder" };

        const seventyTwoHoursMs = 72 * 60 * 60 * 1000;
        const isExpired = !m.hasInteracted && (Date.now() - m.createdAt > seventyTwoHoursMs);

        list.push({
          ...m,
          partner: { uid: partnerUid, ...partner },
          isExpired: isExpired || m.status === 'expired'
        });
      }
      callback(list);
    });
  },

  subscribeToMessages: (matchId, callback) => {
    if (isDemoMode) return demoService.subscribeToMessages(matchId, callback);

    const msgsRef = collection(db, 'messages');
    const q = query(msgsRef, where('matchId', '==', matchId), orderBy('createdAt', 'asc'));

    return onSnapshot(q, (querySnap) => {
      const msgs = [];
      querySnap.forEach(docSnap => {
        msgs.push({ messageId: docSnap.id, ...docSnap.data() });
      });
      callback(msgs);
    });
  },

  sendMessage: async (matchId, senderUid, text) => {
    if (isDemoMode) return demoService.sendMessage(matchId, text);

    const msgsRef = collection(db, 'messages');
    await addDoc(msgsRef, {
      matchId: matchId,
      senderUid: senderUid,
      text: text,
      createdAt: Date.now()
    });

    // Mark match as interacted
    const matchRef = doc(db, 'matches', matchId);
    await updateDoc(matchRef, {
      hasInteracted: true
    });
  },

  markMatchExpired: async (matchId) => {
    if (isDemoMode) return demoService.markMatchExpired(matchId);
    const matchRef = doc(db, 'matches', matchId);
    await updateDoc(matchRef, {
      status: 'expired'
    });
  }
};
