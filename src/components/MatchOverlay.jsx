import React from 'react';
import { MessageSquare, ArrowRight, Sparkles } from 'lucide-react';

export default function MatchOverlay({ match, partner, user, onClose, onSendMessage }) {
  if (!match || !partner) return null;

  const getModeTitle = () => {
    switch (match.mode) {
      case 'hiring':
        return 'Professional Hiring Match';
      case 'coffee':
        return 'Casual Coffee Connection';
      case 'cofounder':
        return 'Co-Founder Partnership';
      default:
        return 'Mutual Connection';
    }
  };

  const getModeDesc = () => {
    switch (match.mode) {
      case 'hiring':
        return 'You both swiped right to discuss roles and collaboration!';
      case 'coffee':
        return 'Time to talk shop and share some industry insights.';
      case 'cofounder':
        return 'A potential venture partnership! Start defining your roadmap.';
      default:
        return 'Double opt-in connection complete.';
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex flex-col justify-center items-center p-6 select-none">
      
      {/* Light red glows */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-red-500/10 rounded-full blur-3xl match-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl match-pulse"></div>

      {/* Main card */}
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl relative text-center">
        
        {/* Sparkle badge */}
        <div className="inline-flex items-center gap-1 bg-red-50 border border-red-100 text-red-500 px-3 py-1 rounded-full text-xs font-black mb-4">
          <Sparkles size={14} className="animate-pulse" />
          <span>IT'S A MATCH!</span>
        </div>

        <h2 className="text-xl font-extrabold text-slate-800 uppercase tracking-wide">
          {getModeTitle()}
        </h2>
        <p className="text-xs text-slate-500 mt-2 max-w-[240px] mx-auto leading-relaxed">
          {getModeDesc()}
        </p>

        {/* Overlapping Avatars */}
        <div className="flex justify-center items-center my-8 relative h-24">
          {/* User Avatar */}
          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-red-500 absolute left-[30%] -translate-x-[20%] z-10 shadow-lg transform -rotate-6 transition-all">
            <img 
              src={user?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
              alt="You"
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Partner Avatar */}
          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-red-500 absolute right-[30%] translate-x-[20%] z-20 shadow-lg transform rotate-6 transition-all">
            <img 
              src={partner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
              alt={partner?.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Partner Info Details */}
        <div className="mb-8">
          <h3 className="font-extrabold text-slate-800 text-base">{partner?.name}</h3>
          <p className="text-[11px] text-slate-500 mt-1">
            {partner?.title} @ <span className="text-slate-700 font-semibold">{partner?.company}</span>
          </p>
          
          <div className="flex flex-wrap justify-center gap-1.5 mt-3.5 max-w-[280px] mx-auto">
            {partner?.skills?.slice(0, 3).map((skill, index) => (
              <span 
                key={index}
                className="bg-slate-50 text-red-500 text-[10px] font-extrabold px-2.5 py-0.5 rounded-lg border border-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => onSendMessage(match.matchId)}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all text-xs shadow-md shadow-red-500/10"
          >
            <MessageSquare size={16} /> Send Direct Message
          </button>
          
          <button
            onClick={onClose}
            className="w-full bg-white border border-slate-250 hover:border-slate-350 text-slate-500 hover:text-slate-800 py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 font-bold transition-all text-xs"
          >
            Keep Swiping <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
