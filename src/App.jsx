import React, { useState, useEffect } from 'react';
import { Sparkles, MessageSquare, Heart, User, Send, Smartphone, ShieldCheck, Mail, RefreshCw } from 'lucide-react';
import { authActions, isDemoMode, chatActions } from './firebase';
import Onboarding from './components/Onboarding';
import SwipeDeck from './components/SwipeDeck';
import ChatScreen from './components/ChatScreen';
import ProfileScreen from './components/ProfileScreen';
import MatchOverlay from './components/MatchOverlay';
import SwipeLogo from './components/SwipeLogo';

// OTP Countdown Resend Timer
function ResendTimer({ onResend }) {
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (seconds <= 0) return;
    const interval = setInterval(() => {
      setSeconds(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [seconds]);

  if (seconds <= 0) {
    return (
      <button
        type="button"
        onClick={() => {
          setSeconds(30);
          onResend();
        }}
        className="text-xs font-bold text-red-500 hover:text-red-600 transition-all"
      >
        Resend OTP Code
      </button>
    );
  }

  return (
    <span className="text-xs text-slate-400">
      Resend code in <strong className="text-slate-600">{seconds}s</strong>
    </span>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState('swipe');
  
  // OTP Auth Form states
  const [identifier, setIdentifier] = useState(''); // Email or Mobile Number
  const [verificationCode, setVerificationCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Match overlay trigger
  const [activeMatch, setActiveMatch] = useState(null);
  const [matchPartner, setMatchPartner] = useState(null);
  
  // Navigation deep link to chat
  const [deepLinkMatchId, setDeepLinkMatchId] = useState(null);
  
  // Unread/Active matches count
  const [activeMatchesCount, setActiveMatchesCount] = useState(0);

  // Auth State Subscription
  useEffect(() => {
    const unsubscribe = authActions.subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Subscribe to matches list to maintain a badge count of active connections
  useEffect(() => {
    if (!user || !user.isOnboarded) {
      setActiveMatchesCount(0);
      return;
    }

    const unsubscribe = chatActions.subscribeToMatches(user.uid, (list) => {
      const activeUnexpired = list.filter(m => !m.isExpired);
      setActiveMatchesCount(activeUnexpired.length);
    });

    return unsubscribe;
  }, [user]);

  const handleSendOTP = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) {
      setAuthError("Please input a valid Email or Mobile Number");
      return;
    }
    
    setAuthError('');
    setAuthLoading(true);
    try {
      await authActions.sendOTP(identifier);
      setOtpSent(true);
    } catch (err) {
      setAuthError(err.message || "Failed to dispatch verification code.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!verificationCode.trim()) {
      setAuthError("Verification code is required");
      return;
    }
    
    setAuthError('');
    setAuthLoading(true);
    try {
      await authActions.verifyOTP(identifier, verificationCode);
    } catch (err) {
      setAuthError(err.message || "Verification code is incorrect.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOnboardingComplete = async (profileData) => {
    if (!user) return;
    
    // Zomato Red profile default picture seed
    const sampleAvatars = [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
    ];
    const userAvatar = user.avatar || sampleAvatars[Math.floor(Math.random() * sampleAvatars.length)];

    try {
      const updatedProfile = await authActions.saveProfile(user.uid, {
        ...profileData,
        avatar: userAvatar
      });
      setUser(prev => ({ ...prev, ...updatedProfile }));
      setCurrentTab('swipe');
    } catch (err) {
      console.error("Error finalizing profile:", err);
    }
  };

  const handleUpdateProfile = async (updatedData) => {
    if (!user) return;
    try {
      const updatedProfile = await authActions.saveProfile(user.uid, updatedData);
      setUser(prev => ({ ...prev, ...updatedProfile }));
    } catch (err) {
      console.error("Error saving profile changes:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await authActions.logout();
      setCurrentTab('swipe');
      setIdentifier('');
      setVerificationCode('');
      setOtpSent(false);
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  const handleMatchTrigger = (matchObj, partnerProfile) => {
    setActiveMatch(matchObj);
    setMatchPartner(partnerProfile);
  };

  const handleCloseMatchOverlay = () => {
    setActiveMatch(null);
    setMatchPartner(null);
  };

  const handleSendMessageFromMatch = (matchId) => {
    setDeepLinkMatchId(matchId);
    handleCloseMatchOverlay();
    setCurrentTab('chat');
  };

  const handleModeChange = async (newMode) => {
    if (!user) return;
    setUser(prev => ({ ...prev, currentMode: newMode }));
    await handleUpdateProfile({ ...user, currentMode: newMode });
  };

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col justify-center items-center bg-white text-red-500 gap-3">
        <RefreshCw size={36} className="animate-spin text-red-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Loading Swipe...</h3>
      </div>
    );
  }

  // View: Login Screen (Redesigned with Zomato Crimson Light-Mode Aesthetics)
  if (!user) {
    return (
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-center items-center min-h-[500px]">
        
        {/* Glow red backdrops */}
        <div className="absolute top-0 left-1/4 w-48 h-48 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Zomato-themed Header */}
        <div className="text-center mb-6 relative z-10 select-none flex flex-col items-center">
          <div className="mb-4 hover:scale-105 transition-all duration-300">
            <SwipeLogo size={68} />
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">
            Swipe
          </h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold mt-1.5">
            double opt-in professional network
          </p>
        </div>

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="w-full bg-red-50/60 border border-red-100/60 px-4 py-2.5 rounded-xl mb-6 flex items-center justify-center gap-1.5 select-none relative z-10 text-[10px] text-red-700 text-center leading-normal">
            ⚙️ <strong>OTP DEMO:</strong> Input your email/phone. Hitting "Send OTP" will dispatch a simulated popup with the code.
          </div>
        )}

        {/* Form area: Toggle between send OTP and verify code */}
        {!otpSent ? (
          <form onSubmit={handleSendOTP} className="w-full space-y-4 relative z-10">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Email or Mobile Number</label>
              <div className="relative">
                <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="e.g. builder@example.com or +1234567890"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl pl-11 pr-4 py-3.5 text-xs text-slate-800 focus:outline-none placeholder-slate-400"
                />
              </div>
            </div>

            {authError && (
              <p className="text-red-500 text-xs text-center font-semibold">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all text-xs shadow-md shadow-red-500/10"
            >
              <Send size={15} /> 
              {authLoading ? "Sending OTP..." : "Send Verification OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="w-full space-y-4 relative z-10">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Enter 6-Digit OTP</label>
              <p className="text-[10px] text-slate-500 mb-2">Code sent to <strong>{identifier}</strong></p>
              
              <div className="relative">
                <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  value={verificationCode}
                  onChange={e => setVerificationCode(e.target.value)}
                  placeholder="e.g. 123456"
                  maxLength="6"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl pl-11 pr-4 py-3.5 text-xs text-slate-800 focus:outline-none font-semibold tracking-widest text-center"
                />
              </div>
            </div>

            {authError && (
              <p className="text-red-500 text-xs text-center font-semibold">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all text-xs shadow-md shadow-red-500/10"
            >
              Verify & Login
            </button>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setVerificationCode('');
                  setAuthError('');
                }}
                className="text-xs text-slate-500 hover:text-slate-800 transition-all font-semibold"
              >
                Change Number/Email
              </button>
              <ResendTimer onResend={handleSendOTP} />
            </div>
          </form>
        )}
      </div>
    );
  }

  // View: Onboarding Screen
  if (!user.isOnboarded) {
    return (
      <Onboarding 
        user={user} 
        onComplete={handleOnboardingComplete} 
      />
    );
  }

  // Main Dashboard View (Zomato Themed navigation and cards)
  return (
    <div className="w-full max-w-md h-screen flex flex-col justify-between items-center relative overflow-hidden select-none bg-slate-50">
      
      {/* Active Tab rendering */}
      <div className="flex-1 w-full flex justify-center items-center">
        {currentTab === 'swipe' && (
          <SwipeDeck 
            user={user} 
            activeMode={user.currentMode || 'hiring'}
            onModeChange={handleModeChange}
            onMatchTrigger={handleMatchTrigger}
          />
        )}
        
        {currentTab === 'chat' && (
          <ChatScreen 
            user={user} 
            preSelectedMatchId={deepLinkMatchId}
            onClearPreSelection={() => setDeepLinkMatchId(null)}
          />
        )}
        
        {currentTab === 'profile' && (
          <ProfileScreen 
            user={user} 
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* Persistent Bottom Tab Bar Navigation (Zomato styling: pure white bar, red indicators) */}
      <div className="w-full bg-white border-t border-slate-200 p-2.5 flex items-center justify-around z-20 shadow-md">
        <button
          onClick={() => setCurrentTab('swipe')}
          className={`flex-1 flex flex-col items-center py-2 gap-1 transition-all ${
            currentTab === 'swipe' ? 'text-red-500 scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Heart size={20} fill={currentTab === 'swipe' ? 'currentColor' : 'none'} />
          <span className="text-[9px] uppercase tracking-wider font-extrabold">Discover</span>
        </button>

        <button
          onClick={() => setCurrentTab('chat')}
          className={`flex-1 flex flex-col items-center py-2 gap-1 transition-all relative ${
            currentTab === 'chat' ? 'text-red-500 scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <MessageSquare size={20} fill={currentTab === 'chat' ? 'currentColor' : 'none'} />
          {activeMatchesCount > 0 && (
            <span className="absolute top-1 right-6 bg-red-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex justify-center items-center shadow-md border border-white select-none">
              {activeMatchesCount}
            </span>
          )}
          <span className="text-[9px] uppercase tracking-wider font-extrabold">Matches</span>
        </button>

        <button
          onClick={() => setCurrentTab('profile')}
          className={`flex-1 flex flex-col items-center py-2 gap-1 transition-all ${
            currentTab === 'profile' ? 'text-red-500 scale-105 font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User size={20} fill={currentTab === 'profile' ? 'currentColor' : 'none'} />
          <span className="text-[9px] uppercase tracking-wider font-extrabold">Profile</span>
        </button>
      </div>

      {/* Match Overlay Modal */}
      {activeMatch && (
        <MatchOverlay 
          match={activeMatch}
          partner={matchPartner}
          user={user}
          onClose={handleCloseMatchOverlay}
          onSendMessage={handleSendMessageFromMatch}
        />
      )}
    </div>
  );
}
