import React, { useState } from 'react';
import { Briefcase, Award, LogOut, Save, Plus, Trash2, Edit2, Link, Code, Layers, Upload, Paperclip, Download } from 'lucide-react';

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

export default function ProfileScreen({ user, onUpdateProfile, onLogout }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    title: user?.title || '',
    company: user?.company || '',
    bio: user?.bio || '',
    currentMode: user?.currentMode || 'hiring',
    roleType: user?.roleType || 'candidate',
    linkedin: user?.linkedin || '',
    skills: user?.skills || [],
    artifacts: user?.artifacts || []
  });

  const [newSkill, setNewSkill] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateProfile(formData);
      setIsEditing(false);
    } catch (err) {
      console.error("Error saving profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSkill = (skill) => {
    setFormData(prev => {
      const skills = prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill];
      return { ...prev, skills };
    });
  };

  const addCustomSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const handleArtifactChange = (index, field, value) => {
    setFormData(prev => {
      const artifacts = [...prev.artifacts];
      artifacts[index][field] = value;
      return { ...prev, artifacts };
    });
  };

  const addArtifact = () => {
    if (formData.artifacts.length < 3) {
      setFormData(prev => ({
        ...prev,
        artifacts: [...prev.artifacts, { type: 'link', url: '', caption: '' }]
      }));
    }
  };

  const removeArtifact = (index) => {
    setFormData(prev => ({
      ...prev,
      artifacts: prev.artifacts.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="w-full max-w-md h-[92vh] flex flex-col bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-xl relative">
      
      {/* Light red blurs */}
      <div className="absolute top-0 left-1/4 w-32 h-32 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between z-10 shadow-sm select-none">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wide">
            {isEditing ? "Edit Profile" : "My Profile"}
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">Manage how you look to matches</p>
        </div>
        
        <div className="flex gap-2">
          {isEditing ? (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-red-500 hover:bg-red-650 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shadow-md shadow-red-500/10"
            >
              <Save size={13} /> {isSaving ? "Saving..." : "Save"}
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-850 px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shadow-sm"
            >
              <Edit2 size={13} /> Edit
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar z-10">
        
        {/* Profile Card Header (Read Mode) */}
        {!isEditing && (
          <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center gap-4 shadow-sm select-none">
            <img 
              src={user?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-sm"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-800 text-base truncate">{formData.name}</h3>
                {formData.linkedin && (
                  <a 
                    href={formData.linkedin} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 flex items-center"
                  >
                    <LinkedinIcon size={14} />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">{formData.title}</p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5 font-bold">@ {formData.company}</p>
            </div>
          </div>
        )}

        {isEditing ? (
          /* EDIT MODE FIELDS */
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Job Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-white border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Company</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={e => setFormData({...formData, company: e.target.value})}
                  className="w-full bg-white border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">LinkedIn Profile Link</label>
              <input
                type="text"
                value={formData.linkedin}
                onChange={e => setFormData({...formData, linkedin: e.target.value})}
                placeholder="e.g. https://linkedin.com/in/username"
                className="w-full bg-white border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Bio</label>
              <textarea
                value={formData.bio}
                onChange={e => setFormData({...formData, bio: e.target.value})}
                rows="3"
                className="w-full bg-white border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none font-semibold resize-none"
              />
            </div>

            {/* Mode Settings */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-sm select-none">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Default Matchmaking Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {['hiring', 'coffee', 'cofounder'].map(mode => (
                  <button
                    type="button"
                    key={mode}
                    onClick={() => setFormData({...formData, currentMode: mode})}
                    className={`py-2 text-[10px] font-black uppercase rounded-lg border transition-all ${
                      formData.currentMode === mode
                        ? 'bg-red-500 border-red-500 text-white shadow-sm'
                        : 'bg-transparent border-slate-200 text-slate-400'
                    }`}
                  >
                    {mode === 'hiring' && 'Hiring'}
                    {mode === 'coffee' && 'Coffee'}
                    {mode === 'cofounder' && 'Founder'}
                  </button>
                ))}
              </div>

              {formData.currentMode === 'hiring' && (
                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Seeking Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, roleType: 'candidate'})}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                        formData.roleType === 'candidate'
                          ? 'bg-red-50 border-red-500 text-red-500'
                          : 'bg-transparent border-slate-200 text-slate-400'
                      }`}
                    >
                      Candidate
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, roleType: 'employer'})}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                        formData.roleType === 'employer'
                          ? 'bg-red-50 border-red-500 text-red-500'
                          : 'bg-transparent border-slate-200 text-slate-400'
                      }`}
                    >
                      Employer
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Skills Editing */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Skills Tags</label>
              <div className="flex flex-wrap gap-1">
                {formData.skills.map(skill => (
                  <span 
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className="bg-red-50 hover:bg-red-100 text-red-500 border border-red-100 px-2 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer flex items-center gap-1 select-none"
                  >
                    {skill} <span className="text-[8px] text-red-400 font-normal">x</span>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 mt-2 select-none">
                <input
                  type="text"
                  value={newSkill}
                  onChange={e => setNewSkill(e.target.value)}
                  placeholder="Custom skill..."
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="bg-red-500 hover:bg-red-600 text-white px-2.5 rounded-xl transition-all shadow-md shadow-red-500/10"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Artifacts Editing */}
            <div className="space-y-3 select-none">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Work Artifacts</label>
                {formData.artifacts.length < 3 && (
                  <button
                    type="button"
                    onClick={addArtifact}
                    className="text-red-500 hover:text-red-650 text-xs font-bold flex items-center gap-0.5"
                  >
                    <Plus size={12} /> Add
                  </button>
                )}
              </div>

              {formData.artifacts.map((art, idx) => (
                <div key={idx} className="bg-slate-50 p-3.5 border border-slate-200 rounded-2xl relative space-y-2 shadow-sm">
                  <button
                    type="button"
                    onClick={() => removeArtifact(idx)}
                    className="absolute top-2 right-2 text-slate-455 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>

                  <div className="flex gap-2">
                    {['link', 'image', 'text', 'file'].map(t => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => handleArtifactChange(idx, 'type', t)}
                        className={`flex-1 py-1 text-[10px] font-bold capitalize rounded-lg border transition-all ${
                          art.type === t
                            ? 'bg-white border-red-500 text-red-500 shadow-sm'
                            : 'bg-transparent border-slate-200 text-slate-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {art.type === 'file' ? (
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                        Upload Document / Image
                      </label>
                      <input
                        type="file"
                        accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        id={`file-upload-profile-${idx}`}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            if (file.size > 1500000) {
                              alert("File is too large (max 1.5MB). Please select a smaller file to keep Demo Mode stable.");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              handleArtifactChange(idx, 'url', event.target.result); // Base64 data URL
                              handleArtifactChange(idx, 'fileName', file.name);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <label
                        htmlFor={`file-upload-profile-${idx}`}
                        className="flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-red-500 bg-white p-3 rounded-xl cursor-pointer transition-all gap-1"
                      >
                        <Upload size={14} className="text-slate-400" />
                        <span className="text-[10px] text-slate-500 font-bold text-center">
                          {art.fileName ? `Replace: ${art.fileName}` : 'Click to Select Image / PDF / Doc'}
                        </span>
                      </label>
                      {art.url && (
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-1">
                            ✓ Attached: {art.fileName || 'file'}
                          </span>
                          {art.url.startsWith('data:image/') && (
                            <img src={art.url} className="w-8 h-8 object-cover rounded-md border border-slate-100" />
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={art.url}
                      onChange={e => handleArtifactChange(idx, 'url', e.target.value)}
                      placeholder={art.type === 'text' ? 'Code snippet / description' : 'Artifact Link / Image URL'}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                    />
                  )}
                  <input
                    type="text"
                    value={art.caption}
                    onChange={e => handleArtifactChange(idx, 'caption', e.target.value)}
                    placeholder="Caption describing this work"
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* VIEW MODE DETAILS */
          <div className="space-y-6">
            
            {/* Bio info */}
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5 select-none">Bio</label>
              <p className="text-sm text-slate-700 leading-relaxed bg-white border border-slate-200 p-3.5 rounded-2xl select-text shadow-sm font-semibold">
                "{formData.bio}"
              </p>
            </div>

            {/* Current Matching Configuration */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between shadow-sm select-none">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Active Mode</label>
                <div className="text-sm font-extrabold text-slate-850 flex items-center gap-1.5 capitalize">
                  {formData.currentMode === 'hiring' && <Briefcase size={14} className="text-red-500" />}
                  {formData.currentMode === 'coffee' && <Layers size={14} className="text-amber-500" />}
                  {formData.currentMode === 'cofounder' && <Award size={14} className="text-emerald-500" />}
                  {formData.currentMode} mode
                </div>
              </div>
              
              {formData.currentMode === 'hiring' && (
                <div className="text-right">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Seeking</label>
                  <span className="text-[10px] font-extrabold bg-red-50 text-red-500 px-2 py-0.5 rounded-full border border-red-100 uppercase tracking-wider">
                    {formData.roleType}
                  </span>
                </div>
              )}
            </div>

            {/* Skills tags */}
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2 select-none">Skills Tags</label>
              <div className="flex flex-wrap gap-1.5">
                {formData.skills.length === 0 ? (
                  <p className="text-sm text-slate-400 font-semibold">No skills added yet.</p>
                ) : (
                  formData.skills.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-white text-red-500 border border-slate-200 px-3 py-1 rounded-lg text-xs font-extrabold shadow-sm"
                    >
                      {skill}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Artifacts Portfolio */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1 select-none">Work Artifacts</label>
              
              {formData.artifacts.length === 0 ? (
                <p className="text-sm text-slate-400 font-semibold">No work artifacts uploaded.</p>
              ) : (
                formData.artifacts.map((art, index) => (
                  <div key={index} className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-450 uppercase tracking-wider">
                        Artifact #{index + 1} ({art.type})
                      </span>
                      {art.type === 'link' && (
                        <a 
                          href={art.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-red-500 hover:text-red-650 text-xs font-black flex items-center gap-0.5"
                        >
                          View Link
                        </a>
                      )}
                    </div>

                    {art.type === 'image' && (
                      <div className="relative rounded-lg overflow-hidden border border-slate-100 bg-slate-100 max-h-[120px] flex items-center justify-center select-none">
                        <img 
                          src={art.url} 
                          alt={art.caption}
                          className="w-full object-cover max-h-[120px]"
                        />
                      </div>
                    )}

                    {art.type === 'text' && (
                      <div className="bg-slate-50 rounded-lg p-2 font-mono text-xs text-red-650 leading-normal border border-slate-100 whitespace-pre overflow-x-auto custom-scrollbar select-text max-h-[120px]">
                        {art.url}
                      </div>
                    )}

                    {art.type === 'file' && (
                      art.url && art.url.startsWith('data:image/') ? (
                        <div className="relative rounded-lg overflow-hidden border border-slate-100 bg-slate-100 max-h-[120px] flex items-center justify-center select-none">
                          <img 
                            src={art.url} 
                            alt={art.caption || art.fileName}
                            className="w-full object-cover max-h-[120px]"
                          />
                        </div>
                      ) : (
                        <div className="bg-red-50/20 border border-red-100/55 rounded-lg p-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            <Paperclip size={16} className="text-red-500 shrink-0" />
                            <span className="text-xs text-slate-700 font-bold truncate max-w-[200px]">
                              {art.fileName || "Attached File"}
                            </span>
                          </div>
                          {art.url && (
                            <a 
                              href={art.url} 
                              download={art.fileName || "download"}
                              className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-all shadow-sm flex items-center justify-center"
                            >
                              <Download size={12} />
                            </a>
                          )}
                        </div>
                      )
                    )}

                    <p className="text-xs text-slate-600 mt-1 select-text font-semibold leading-normal">
                      {art.caption}
                    </p>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

      </div>

      {/* Logout Action (Zomato brand styling) */}
      {!isEditing && (
        <div className="p-4 bg-white border-t border-slate-200 flex justify-center items-center z-10 shadow-sm select-none">
          <button
            onClick={onLogout}
            className="text-xs font-bold text-red-500 hover:text-white hover:bg-red-500 px-4 py-2.5 rounded-xl border border-red-500/20 hover:border-red-500 flex items-center gap-1.5 transition-all w-full justify-center"
          >
            <LogOut size={14} /> Log Out Account
          </button>
        </div>
      )}
    </div>
  );
}
