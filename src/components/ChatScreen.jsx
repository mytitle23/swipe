import React, { useState, useEffect, useRef } from 'react';
import { chatActions } from '../firebase';
import { ArrowLeft, Send, Clock, ShieldAlert, Sparkles, MessageSquare, Briefcase, Layers, Award } from 'lucide-react';

// Live Countdown Timer Component
function CountdownTimer({ createdAt, hasInteracted, matchId, onExpire }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [severity, setSeverity] = useState('normal'); // normal | warning | critical

  useEffect(() => {
    if (hasInteracted) return;

    const timer = setInterval(() => {
      const seventyTwoHoursMs = 72 * 60 * 60 * 1000;
      const expiresAt = createdAt + seventyTwoHoursMs;
      const diff = expiresAt - Date.now();

      if (diff <= 0) {
        clearInterval(timer);
        setTimeLeft('Expired');
        onExpire(matchId);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        if (hours < 12) {
          setSeverity('critical');
        } else if (hours < 24) {
          setSeverity('warning');
        } else {
          setSeverity('normal');
        }

        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [createdAt, hasInteracted, matchId, onExpire]);

  if (hasInteracted) {
    return <span className="text-[10px] text-red-500 font-black flex items-center gap-1"><Sparkles size={10} /> Solidified</span>;
  }

  const getSeverityClass = () => {
    switch (severity) {
      case 'critical':
        return 'text-red-500 font-extrabold animate-pulse';
      case 'warning':
        return 'text-amber-500 font-bold';
      default:
        return 'text-red-500 font-semibold';
    }
  };

  return (
    <span className={`text-[10px] flex items-center gap-1 ${getSeverityClass()}`}>
      <Clock size={11} />
      <span>{timeLeft}</span>
    </span>
  );
}

export default function ChatScreen({ user, preSelectedMatchId, onClearPreSelection }) {
  const [matches, setMatches] = useState([]);
  const [activeMatch, setActiveMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  // Subscribe to matches list
  useEffect(() => {
    const unsubscribe = chatActions.subscribeToMatches(user.uid, (list) => {
      const activeList = list.filter(m => !m.isExpired);
      setMatches(activeList);

      if (preSelectedMatchId) {
        const target = activeList.find(m => m.matchId === preSelectedMatchId);
        if (target) {
          setActiveMatch(target);
          onClearPreSelection();
        }
      } else if (activeMatch) {
        const updated = activeList.find(m => m.matchId === activeMatch.matchId);
        if (updated) {
          setActiveMatch(updated);
        } else {
          setActiveMatch(null);
        }
      }
    });
    return unsubscribe;
  }, [user.uid, preSelectedMatchId, activeMatch?.matchId]);

  // Subscribe to active match messages
  useEffect(() => {
    if (!activeMatch) {
      setMessages([]);
      return;
    }

    const unsubscribe = chatActions.subscribeToMessages(activeMatch.matchId, (msgs) => {
      setMessages(msgs);
    });

    return unsubscribe;
  }, [activeMatch?.matchId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeMatch) return;

    const text = inputText;
    setInputText('');
    
    try {
      await chatActions.sendMessage(activeMatch.matchId, user.uid, text);
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const handleExpireMatch = async (matchId) => {
    try {
      await chatActions.markMatchExpired(matchId);
    } catch (err) {
      console.error("Error expiring match:", err);
    }
  };

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'hiring':
        return <Briefcase size={13} className="text-red-500" />;
      case 'coffee':
        return <Layers size={13} className="text-amber-500" />;
      case 'cofounder':
        return <Award size={13} className="text-emerald-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-md h-[92vh] flex flex-col bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-xl relative">
      
      {/* Light red glows */}
      <div className="absolute top-0 left-1/4 w-32 h-32 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {activeMatch ? (
        /* Conversation Window */
        <div className="flex-1 flex flex-col h-full relative z-10">
          
          {/* Active Chat Header */}
          <div className="p-4 bg-white border-b border-slate-100 flex items-center gap-3 shadow-sm select-none">
            <button 
              onClick={() => setActiveMatch(null)}
              className="p-2 -ml-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-all"
            >
              <ArrowLeft size={18} />
            </button>
            
            <img 
              src={activeMatch.partner.avatar} 
              alt={activeMatch.partner.name}
              className="w-10 h-10 rounded-xl object-cover border border-slate-100 shadow-sm"
            />
            
            <div className="flex-1 min-w-0">
              <h3 className="font-extrabold text-slate-800 text-sm truncate">{activeMatch.partner.name}</h3>
              <p className="text-[10px] text-slate-500 truncate flex items-center gap-1 mt-0.5 font-bold uppercase tracking-wider">
                {getModeIcon(activeMatch.mode)}
                <span className="ml-1">{activeMatch.mode} Mode</span>
              </p>
            </div>

            {/* Header Timer indicator */}
            <div className="bg-slate-100/80 px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-sm">
              <CountdownTimer 
                createdAt={activeMatch.createdAt} 
                hasInteracted={activeMatch.hasInteracted} 
                matchId={activeMatch.matchId}
                onExpire={handleExpireMatch}
              />
            </div>
          </div>

          {/* Chat warning notification (if not interacted yet) */}
          {!activeMatch.hasInteracted && (
            <div className="bg-red-50 border-b border-red-100/60 p-2.5 px-4 flex items-start gap-2 select-none">
              <ShieldAlert size={14} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-500 leading-normal font-semibold">
                <strong>Urgency Alert:</strong> Start talking! If no message is sent within 72 hours of connection, it disappears permanently.
              </p>
            </div>
          )}

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-2 select-none">
                <div className="bg-red-500/10 p-3 rounded-2xl border border-red-500/20 text-red-500">
                  <MessageSquare size={20} />
                </div>
                <h4 className="font-extrabold text-slate-700 text-xs mt-2">No conversation yet</h4>
                <p className="text-[10px] text-slate-400 max-w-[200px] leading-relaxed">
                  Break the ice by discussing the portfolios or artifacts you swiped on!
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderUid === user.uid;
                return (
                  <div 
                    key={msg.messageId}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[75%] rounded-2xl p-3 text-sm leading-normal select-text shadow-sm ${
                      isMe 
                        ? 'bg-red-500 text-white rounded-br-none' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                    }`}>
                      <p className="font-semibold">{msg.text}</p>
                      <span className={`block text-[10px] mt-1.5 text-right select-none ${isMe ? 'text-red-100' : 'text-slate-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Form */}
          <form 
            onSubmit={handleSendMessage}
            className="p-3 bg-white border-t border-slate-200 flex gap-2 items-center"
          >
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white p-3 rounded-xl transition-all shadow-md shadow-red-500/10 flex justify-center items-center"
            >
              <Send size={15} />
            </button>
          </form>

        </div>
      ) : (
        /* Matches Conversation List */
        <div className="flex-1 flex flex-col h-full relative z-10">
          
          {/* Matches Header */}
          <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between select-none shadow-sm">
            <div>
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-wide">Direct Messages</h2>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">Validate active double opt-in connections</p>
            </div>
            <div className="bg-red-50 border border-red-100 text-xs font-black text-red-500 px-2.5 py-1 rounded-lg">
              {matches.length} MATCHES
            </div>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {matches.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center p-8 space-y-3 select-none">
                <Sparkles size={32} className="text-red-500 animate-pulse opacity-60" />
                <h3 className="font-extrabold text-slate-800 text-sm">No connections yet</h3>
                <p className="text-xs text-slate-500 max-w-[220px] leading-relaxed">
                  Swipe right on visual project portfolios. Mutual interest will trigger a spark countdown chat!
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {matches.map((m) => (
                  <button
                    key={m.matchId}
                    onClick={() => setActiveMatch(m)}
                    className="w-full flex items-center gap-3.5 p-4 hover:bg-slate-100/50 text-left transition-all border-b border-slate-100"
                  >
                    <div className="relative">
                      <img 
                        src={m.partner.avatar} 
                        alt={m.partner.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-100 shadow-sm"
                      />
                      <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                        {getModeIcon(m.mode)}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-extrabold text-slate-800 text-base truncate">{m.partner.name}</h3>
                        <CountdownTimer 
                          createdAt={m.createdAt} 
                          hasInteracted={m.hasInteracted} 
                          matchId={m.matchId}
                          onExpire={handleExpireMatch}
                        />
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {m.partner.title} @ <span className="font-bold text-slate-700">{m.partner.company}</span>
                      </p>
                      
                      <p className="text-[10px] text-slate-400 mt-1 capitalize font-bold">
                        Pool: {m.mode}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
