import React, { useState, useEffect, useRef } from 'react';
import { Briefcase, Layers, Award, Heart, X, ChevronLeft, ChevronRight, RefreshCw, ExternalLink, Code, Paperclip, Download } from 'lucide-react';
import { swipeActions } from '../firebase';

// Custom inline LinkedIn SVG icon for maximum robustness
function LinkedinIcon({ size = 16, className = "" }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
    </svg>
  );
}

export default function SwipeDeck({ user, activeMode, onModeChange, onMatchTrigger }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Artifact carousel index for the top card
  const [artifactIdx, setArtifactIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [currentIndex, artifactIdx]);

  // Gesture State
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState(null); // 'like' | 'pass' | null

  const cardRef = useRef(null);

  // Load profiles when mode changes
  useEffect(() => {
    async function loadProfiles() {
      setLoading(true);
      try {
        const pool = await swipeActions.fetchSwipePool(user.uid, activeMode);
        setProfiles(pool);
        setCurrentIndex(0);
        setArtifactIdx(0);
      } catch (err) {
        console.error("Error loading swipe pool:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfiles();
  }, [activeMode, user.uid]);

  const handlePointerDown = (e) => {
    if (e.target.closest('.scrollable-area') || e.target.closest('button') || e.target.closest('a')) {
      return;
    }
    
    setIsDragging(true);
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
    setDragStart({ x: clientX, y: clientY });
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;

    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;

    const offsetX = clientX - dragStart.x;
    const offsetY = clientY - dragStart.y;

    setDragOffset({ x: offsetX, y: offsetY });

    // Determine overlay badge
    if (offsetX > 60) {
      setSwipeDirection('like');
    } else if (offsetX < -60) {
      setSwipeDirection('pass');
    } else {
      setSwipeDirection(null);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const threshold = 150;
    if (dragOffset.x > threshold) {
      triggerSwipe('like');
    } else if (dragOffset.x < -threshold) {
      triggerSwipe('pass');
    } else {
      setDragOffset({ x: 0, y: 0 });
      setSwipeDirection(null);
    }
  };

  const triggerSwipe = (direction) => {
    if (currentIndex >= profiles.length) return;
    
    const targetProfile = profiles[currentIndex];
    const offscreenWidth = window.innerWidth > 500 ? 500 : window.innerWidth;
    const finalX = direction === 'like' ? offscreenWidth + 100 : -offscreenWidth - 100;
    
    setDragOffset({ x: finalX, y: 0 });
    setSwipeDirection(direction);

    // Save interaction
    swipeActions.recordSwipe(user.uid, targetProfile.uid, activeMode, direction, (matchObj, partnerProfile) => {
      onMatchTrigger(matchObj, partnerProfile);
    });

    // Advance index after animation
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setDragOffset({ x: 0, y: 0 });
      setSwipeDirection(null);
      setArtifactIdx(0);
    }, 200);
  };

  const currentProfile = profiles[currentIndex];

  const nextArtifact = (e) => {
    e.stopPropagation();
    if (currentProfile && currentProfile.artifacts) {
      setArtifactIdx(prev => (prev + 1) % currentProfile.artifacts.length);
    }
  };

  const prevArtifact = (e) => {
    e.stopPropagation();
    if (currentProfile && currentProfile.artifacts) {
      setArtifactIdx(prev => (prev - 1 + currentProfile.artifacts.length) % currentProfile.artifacts.length);
    }
  };

  const cardStyle = isDragging
    ? {
        transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.08}deg)`,
        transition: 'none'
      }
    : dragOffset.x !== 0
    ? {
        transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.08}deg)`,
        transition: 'transform 0.2s ease-out'
      }
    : {};

  return (
    <div className="w-full max-w-md h-[92vh] flex flex-col items-center bg-slate-50 border border-slate-200 rounded-3xl p-4 shadow-xl relative">
      
      {/* Light Zomato branding red glows */}
      <div className="absolute top-0 left-1/4 w-40 h-40 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Mode Toggles (Zomato Styling: white container, bold crimson text indicators) */}
      <div className="w-full flex bg-white p-1.5 rounded-2xl border border-slate-200 mb-4 z-10 shadow-sm select-none">
        <button
          onClick={() => onModeChange('hiring')}
          className={`flex-1 flex flex-col items-center py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all gap-1 ${
            activeMode === 'hiring' 
              ? 'bg-red-500 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Briefcase size={15} />
          Hiring
        </button>
        <button
          onClick={() => onModeChange('coffee')}
          className={`flex-1 flex flex-col items-center py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all gap-1 ${
            activeMode === 'coffee' 
              ? 'bg-red-500 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Layers size={15} />
          Coffee
        </button>
        <button
          onClick={() => onModeChange('cofounder')}
          className={`flex-1 flex flex-col items-center py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all gap-1 ${
            activeMode === 'cofounder' 
              ? 'bg-red-500 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Award size={15} />
          Co-Founder
        </button>
      </div>

      {/* Central Deck Workspace */}
      <div className="flex-1 w-full relative overflow-hidden flex justify-center items-center">
        {loading ? (
          <div className="text-center text-slate-400 space-y-2 select-none">
            <RefreshCw size={24} className="animate-spin mx-auto text-red-500" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Finding matches...</p>
          </div>
        ) : currentIndex >= profiles.length ? (
          <div className="text-center p-6 bg-white border border-slate-200 rounded-3xl max-w-[280px] shadow-sm select-none">
            <Layers size={40} className="mx-auto text-red-500 mb-3 opacity-60" />
            <h3 className="font-extrabold text-slate-800 text-sm">No profiles found</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              You've cleared the entire <strong>{activeMode}</strong> pool. Toggle modes or refresh.
            </p>
            <button
              onClick={async () => {
                setLoading(true);
                const pool = await swipeActions.fetchSwipePool(user.uid, activeMode);
                setProfiles(pool);
                setCurrentIndex(0);
                setLoading(false);
              }}
              className="mt-4 text-xs font-bold text-red-500 border border-red-100 hover:bg-red-50 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 mx-auto"
            >
              <RefreshCw size={12} /> Reload Stack
            </button>
          </div>
        ) : (
          <div 
            ref={cardRef}
            style={cardStyle}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            className="absolute w-full h-full bg-white border border-slate-200 rounded-3xl shadow-xl flex flex-col overflow-hidden select-none touch-none"
          >
            {/* Visual Swiping Overlay Badges */}
            {swipeDirection === 'like' && (
              <div className="absolute top-8 left-8 border-4 border-red-500 text-red-500 text-xl font-black rounded-xl px-4 py-2 rotate-[-12deg] z-40 bg-white shadow-xl select-none pointer-events-none tracking-widest uppercase">
                Connect
              </div>
            )}
            {swipeDirection === 'pass' && (
              <div className="absolute top-8 right-8 border-4 border-slate-600 text-slate-600 text-xl font-black rounded-xl px-4 py-2 rotate-[12deg] z-40 bg-white shadow-xl select-none pointer-events-none tracking-widest uppercase">
                Pass
              </div>
            )}

            {/* Top 30%: Profile Details (White Zomato themed layout + LinkedIn button) */}
             <div className="p-4 border-b border-slate-100 bg-white flex items-center gap-3">
              <img 
                src={currentProfile.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
                alt={currentProfile.name}
                className="w-14 h-14 rounded-2xl object-cover border border-slate-100 select-none shadow-sm"
                draggable={false}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-800 text-base truncate">{currentProfile.name}</h3>
                  {currentProfile.roleType && (
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full select-none bg-red-50 text-red-500 border border-red-100 uppercase tracking-wide">
                      {currentProfile.roleType === 'employer' ? 'HIRING' : 'BUILDER'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-semibold truncate mt-0.5">
                  {currentProfile.title} @ <span className="text-slate-700 font-extrabold">{currentProfile.company}</span>
                </p>
              </div>

              {/* LinkedIn Button (Direct Link out) */}
              {currentProfile.linkedin && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(currentProfile.linkedin, '_blank', 'noopener,noreferrer');
                  }}
                  className="bg-blue-50 hover:bg-blue-100 border border-blue-100 p-2 rounded-xl transition-all shadow-sm flex items-center justify-center text-blue-600"
                  title="View LinkedIn Profile"
                >
                  <LinkedinIcon size={16} />
                </button>
              )}
            </div>

            {/* Middle 50%: Scrollable Artifact Content */}
            <div className="flex-1 bg-slate-50/50 p-4 flex flex-col justify-start overflow-y-auto custom-scrollbar scrollable-area">
              
              {/* Profile Bio */}
              <p className="text-sm text-slate-700 leading-relaxed mb-4 italic select-text font-medium">
                "{currentProfile.bio}"
              </p>

              {/* Skill Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {currentProfile.skills.map((skill, index) => (
                  <span 
                    key={index}
                    className="bg-white text-red-500 border border-slate-200 px-3 py-1 rounded-lg text-xs font-extrabold shadow-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* Artifacts Gallery */}
              {currentProfile.artifacts && currentProfile.artifacts.length > 0 && (
                <div className="mt-auto pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1 select-none">
                      <Code size={12} className="text-red-500" /> Proof of Work
                    </span>
                    {currentProfile.artifacts.length > 1 && (
                      <div className="flex gap-1.5">
                        <button 
                          onClick={prevArtifact}
                          className="bg-white p-1 rounded-lg text-slate-500 hover:text-slate-800 border border-slate-200"
                        >
                          <ChevronLeft size={12} />
                        </button>
                        <span className="text-[10px] font-black text-slate-600 px-2 bg-white rounded-lg flex items-center border border-slate-200">
                          {artifactIdx + 1}/{currentProfile.artifacts.length}
                        </span>
                        <button 
                          onClick={nextArtifact}
                          className="bg-white p-1 rounded-lg text-slate-500 hover:text-slate-800 border border-slate-200"
                        >
                          <ChevronRight size={12} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Rendering specific artifact */}
                  {currentProfile.artifacts[artifactIdx] && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-3 overflow-hidden shadow-sm transition-all duration-300">
                      
                      {currentProfile.artifacts[artifactIdx].type === 'image' && (
                        <div className="relative rounded-lg overflow-hidden border border-slate-150 bg-slate-50 min-h-[140px] flex items-center justify-center select-none w-full">
                          {!imgError ? (
                            <img 
                              src={currentProfile.artifacts[artifactIdx].url} 
                              alt={currentProfile.artifacts[artifactIdx].caption}
                              className="w-full object-cover max-h-[160px]"
                              onError={() => setImgError(true)}
                              draggable={false}
                            />
                          ) : (
                            <div className="w-full py-6 px-4 bg-gradient-to-tr from-rose-50 to-red-50 flex flex-col items-center justify-center text-center">
                              <Layers size={28} className="text-red-500 mb-1.5 opacity-85" />
                              <span className="text-[11px] font-extrabold text-red-650 uppercase tracking-wider">Visual Showcase</span>
                              <span className="text-[10px] text-slate-500 mt-1 max-w-[200px] truncate">{currentProfile.artifacts[artifactIdx].caption}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {currentProfile.artifacts[artifactIdx].type === 'text' && (
                        <div className="bg-slate-50 rounded-lg p-2.5 font-mono text-xs text-red-650 leading-normal border border-slate-100 whitespace-pre overflow-x-auto custom-scrollbar select-text max-h-[140px]">
                          {currentProfile.artifacts[artifactIdx].url}
                        </div>
                      )}

                      {currentProfile.artifacts[artifactIdx].type === 'link' && (
                        <div className="bg-red-50/20 border border-red-100/55 rounded-lg p-3 flex items-center justify-between">
                          <div className="min-w-0">
                            <p className="text-xs text-slate-550 truncate max-w-[200px] select-text font-bold">
                              {currentProfile.artifacts[artifactIdx].url}
                            </p>
                          </div>
                          <a 
                            href={currentProfile.artifacts[artifactIdx].url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-all shadow-sm"
                          >
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      )}

                      {currentProfile.artifacts[artifactIdx].type === 'file' && (
                        currentProfile.artifacts[artifactIdx].url && currentProfile.artifacts[artifactIdx].url.startsWith('data:image/') ? (
                          <div className="relative rounded-lg overflow-hidden border border-slate-150 bg-slate-50 min-h-[140px] flex items-center justify-center select-none w-full">
                            <img 
                              src={currentProfile.artifacts[artifactIdx].url} 
                              alt={currentProfile.artifacts[artifactIdx].caption || currentProfile.artifacts[artifactIdx].fileName}
                              className="w-full object-cover max-h-[160px]"
                              draggable={false}
                            />
                          </div>
                        ) : (
                          <div className="bg-red-50/20 border border-red-100/55 rounded-lg p-3 flex items-center justify-between">
                            <div className="flex items-center gap-2 min-w-0">
                              <Paperclip size={16} className="text-red-500 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-slate-700 font-bold truncate max-w-[180px]">
                                  {currentProfile.artifacts[artifactIdx].fileName || "Attachment"}
                                </p>
                              </div>
                            </div>
                            {currentProfile.artifacts[artifactIdx].url && (
                              <a 
                                href={currentProfile.artifacts[artifactIdx].url} 
                                download={currentProfile.artifacts[artifactIdx].fileName || "download"}
                                className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-all shadow-sm flex items-center justify-center"
                              >
                                <Download size={12} />
                              </a>
                            )}
                          </div>
                        )
                      )}

                      <p className="text-xs text-slate-600 mt-2 select-text font-semibold leading-normal">
                        {currentProfile.artifacts[artifactIdx].caption}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom 20%: Control Action Triggers (Zomato styling: pure red heart button) */}
            <div className="p-4 bg-white border-t border-slate-100 flex justify-center items-center gap-6">
              <button 
                onClick={() => triggerSwipe('pass')}
                className="w-12 h-12 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-full flex justify-center items-center border border-slate-200 shadow-md hover:scale-105 active:scale-95 transition-all"
              >
                <X size={20} />
              </button>
              
              <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 select-none">
                Double Opt-In
              </div>

              <button 
                onClick={() => triggerSwipe('like')}
                className="w-12 h-12 bg-red-500 hover:bg-red-650 text-white rounded-full flex justify-center items-center shadow-lg shadow-red-500/10 hover:scale-105 active:scale-95 transition-all"
              >
                <Heart size={20} fill="white" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
