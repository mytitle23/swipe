import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, ArrowRight, ArrowLeft, Award, Link, Code, Layers, Upload } from 'lucide-react';

const COMMON_SKILLS = [
  "React", "Node.js", "TypeScript", "Python", "Figma", "Product Management", 
  "UI/UX", "Tailwind CSS", "Go", "Postgres", "AWS", "Machine Learning", 
  "Growth Marketing", "B2B Sales", "GraphQL", "Docker"
];

export default function Onboarding({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    title: user?.title || '',
    company: user?.company || '',
    bio: user?.bio || '',
    currentMode: user?.currentMode || 'hiring',
    roleType: user?.roleType || 'candidate', // candidate or employer for Hiring mode
    linkedin: user?.linkedin || '',
    skills: user?.skills || [],
    artifacts: user?.artifacts || [
      { type: 'link', url: '', caption: '' }
    ]
  });

  const [customSkill, setCustomSkill] = useState('');
  const [errors, setErrors] = useState({});

  const validateStep = (currentStep) => {
    const errs = {};
    if (currentStep === 1) {
      if (!formData.name.trim()) errs.name = "Name is required";
      if (!formData.title.trim()) errs.title = "Job title is required";
      if (!formData.company.trim()) errs.company = "Company/Affiliation is required";
      if (!formData.bio.trim()) errs.bio = "A brief bio is required";
      
      // Basic LinkedIn format check if filled
      if (formData.linkedin.trim() && !formData.linkedin.includes('linkedin.com')) {
        errs.linkedin = "Please enter a valid LinkedIn profile link";
      }
    } else if (currentStep === 3) {
      if (formData.skills.length === 0) {
        errs.skills = "Please select or add at least one skill";
      }
    } else if (currentStep === 4) {
      // Validate that at least one artifact is complete
      const filled = formData.artifacts.filter(a => a.url.trim() && a.caption.trim());
      if (filled.length === 0) {
        errs.artifacts = "Please complete at least one work artifact details";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateStep(4)) {
      const cleanedArtifacts = formData.artifacts.filter(a => a.url.trim() && a.caption.trim());
      onComplete({
        ...formData,
        artifacts: cleanedArtifacts
      });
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
    if (customSkill.trim() && !formData.skills.includes(customSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, customSkill.trim()]
      }));
      setCustomSkill('');
    }
  };

  const handleArtifactChange = (index, field, value) => {
    setFormData(prev => {
      const artifacts = [...prev.artifacts];
      artifacts[index][field] = value;
      return { ...prev, artifacts };
    });
  };

  const addArtifactRow = () => {
    if (formData.artifacts.length < 3) {
      setFormData(prev => ({
        ...prev,
        artifacts: [...prev.artifacts, { type: 'link', url: '', caption: '' }]
      }));
    }
  };

  const removeArtifactRow = (index) => {
    setFormData(prev => ({
      ...prev,
      artifacts: prev.artifacts.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col max-h-[92vh]">
      
      {/* Red accent blurs */}
      <div className="absolute top-0 left-1/4 w-40 h-40 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="mb-6 relative z-10 select-none">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
          Complete Your Profile
        </h2>
        <p className="text-slate-500 text-xs mt-1 leading-normal">
          {step === 1 && "Start with the professional basics & LinkedIn"}
          {step === 2 && "Select your active networking mode"}
          {step === 3 && "Showcase your professional skillset"}
          {step === 4 && "Add your portfolio and proof of work"}
        </p>

        {/* Progress bar */}
        <div className="flex justify-between items-center mt-4 gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i <= step ? 'bg-red-500' : 'bg-slate-100'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Scrollable Form Content */}
      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar mb-6 relative z-10">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Sarah Jenkins"
                className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none transition-all placeholder-slate-400 text-sm font-semibold"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1 font-bold">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Job Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="Designer"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none transition-all placeholder-slate-400 text-sm font-semibold"
                />
                {errors.title && <p className="text-red-500 text-xs mt-1 font-bold">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Company</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={e => setFormData({...formData, company: e.target.value})}
                  placeholder="DesignCo"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none transition-all placeholder-slate-400 text-sm font-semibold"
                />
                {errors.company && <p className="text-red-500 text-xs mt-1 font-bold">{errors.company}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">LinkedIn Profile URL</label>
              <input
                type="text"
                value={formData.linkedin}
                onChange={e => setFormData({...formData, linkedin: e.target.value})}
                placeholder="https://linkedin.com/in/username"
                className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none transition-all placeholder-slate-400 text-sm font-semibold"
              />
              {errors.linkedin && <p className="text-red-500 text-xs mt-1 font-bold">{errors.linkedin}</p>}
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Professional Bio</label>
              <textarea
                value={formData.bio}
                onChange={e => setFormData({...formData, bio: e.target.value})}
                placeholder="Tell others what you do or seek in 2-3 sentences."
                rows="3"
                className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none transition-all placeholder-slate-400 text-sm font-semibold resize-none"
              />
              {errors.bio && <p className="text-red-500 text-xs mt-1 font-bold">{errors.bio}</p>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Active Matchmaking Mode</label>
            <div className="grid grid-cols-1 gap-3">
              {/* Hiring Mode */}
              <button
                type="button"
                onClick={() => setFormData({...formData, currentMode: 'hiring'})}
                className={`flex items-start p-4 rounded-2xl border text-left transition-all ${
                  formData.currentMode === 'hiring' 
                    ? 'bg-red-50/50 border-red-500' 
                    : 'bg-slate-50/50 border-slate-200 hover:border-slate-350'
                }`}
              >
                <div className="bg-red-500/10 p-2.5 rounded-xl mr-4 text-red-500 mt-1">
                  <Briefcase size={20} />
                </div>
                <div className="flex-1">
                  <div className="font-extrabold text-slate-800 text-sm flex items-center">
                    💼 Hiring Mode
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                    Connect companies looking for top talent and builders looking for roles.
                  </p>
                </div>
              </button>

              {/* Casual Coffee Mode */}
              <button
                type="button"
                onClick={() => setFormData({...formData, currentMode: 'coffee'})}
                className={`flex items-start p-4 rounded-2xl border text-left transition-all ${
                  formData.currentMode === 'coffee' 
                    ? 'bg-red-50/50 border-red-500' 
                    : 'bg-slate-50/50 border-slate-200 hover:border-slate-350'
                }`}
              >
                <div className="bg-amber-500/10 p-2.5 rounded-xl mr-4 text-amber-500 mt-1">
                  <Layers size={20} />
                </div>
                <div className="flex-1">
                  <div className="font-extrabold text-slate-800 text-sm flex items-center">
                    ☕ Casual Coffee
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                    Peer-to-peer industry shop-talk, sharing feedback, or seeking general mentorship.
                  </p>
                </div>
              </button>

              {/* Co-Founder Mode */}
              <button
                type="button"
                onClick={() => setFormData({...formData, currentMode: 'cofounder'})}
                className={`flex items-start p-4 rounded-2xl border text-left transition-all ${
                  formData.currentMode === 'cofounder' 
                    ? 'bg-red-50/50 border-red-500' 
                    : 'bg-slate-50/50 border-slate-200 hover:border-slate-350'
                }`}
              >
                <div className="bg-emerald-500/10 p-2.5 rounded-xl mr-4 text-emerald-500 mt-1">
                  <Award size={20} />
                </div>
                <div className="flex-1">
                  <div className="font-extrabold text-slate-800 text-sm flex items-center">
                    🚀 Co-Founder
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                    High-intent creators and operators looking to build teams together.
                  </p>
                </div>
              </button>
            </div>

            {formData.currentMode === 'hiring' && (
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl mt-4">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Which describes you best?</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, roleType: 'candidate'})}
                    className={`flex-1 py-2.5 text-center text-xs font-extrabold rounded-xl border transition-all ${
                      formData.roleType === 'candidate'
                        ? 'bg-red-500 border-red-500 text-white'
                        : 'bg-transparent border-slate-250 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    I'm a Candidate
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, roleType: 'employer'})}
                    className={`flex-1 py-2.5 text-center text-xs font-extrabold rounded-xl border transition-all ${
                      formData.roleType === 'employer'
                        ? 'bg-red-500 border-red-500 text-white'
                        : 'bg-transparent border-slate-250 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    I'm Hiring
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">Select Skills (minimum 1)</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_SKILLS.map((skill) => {
                const selected = formData.skills.includes(skill);
                return (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 rounded-full text-sm font-extrabold border transition-all ${
                      selected
                        ? 'bg-red-500 border-red-500 text-white shadow-md shadow-red-500/10'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Or Add Custom Skill</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={e => setCustomSkill(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                  placeholder="e.g. Solidity, Flutter..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 focus:outline-none focus:border-red-500 transition-all text-sm font-semibold placeholder-slate-450"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-xl transition-all shadow-md shadow-red-500/10"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {formData.skills.length > 0 && (
              <div className="mt-4">
                <label className="block text-xs font-black text-slate-500 mb-2">Selected ({formData.skills.length}):</label>
                <div className="flex flex-wrap gap-1.5">
                  {formData.skills.map((skill) => (
                    <span 
                      key={skill}
                      className="bg-red-50 border border-red-100 text-red-600 px-2.5 py-1 rounded-lg text-xs font-extrabold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {errors.skills && <p className="text-red-500 text-xs mt-1">{errors.skills}</p>}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">Work Artifacts (Proof of Work)</label>
                {formData.artifacts.length < 3 && (
                  <button
                    type="button"
                    onClick={addArtifactRow}
                    className="text-red-500 hover:text-red-650 text-sm font-bold flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Row
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-550 leading-normal mb-4">
                Include a code repository snippet, design link, or text summary. This serves as your primary profile card display.
              </p>
            </div>

            <div className="space-y-4">
              {formData.artifacts.map((artifact, index) => (
                <div key={index} className="bg-slate-50 p-4 border border-slate-200 rounded-2xl relative space-y-3 shadow-sm">
                  {formData.artifacts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArtifactRow(index)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">Type</label>
                    <div className="flex gap-2">
                      {['link', 'image', 'text', 'file'].map((t) => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => handleArtifactChange(index, 'type', t)}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg border capitalize transition-all ${
                            artifact.type === t
                              ? 'bg-white border-red-500 text-red-500 shadow-sm'
                              : 'bg-transparent border-slate-200 text-slate-400'
                          }`}
                        >
                          {t === 'link' && <Link size={12} className="inline mr-1" />}
                          {t === 'image' && <Layers size={12} className="inline mr-1" />}
                          {t === 'text' && <Code size={12} className="inline mr-1" />}
                          {t === 'file' && <Upload size={12} className="inline mr-1" />}
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    {artifact.type === 'file' ? (
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                          Upload Document / Image
                        </label>
                        <input
                          type="file"
                          accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          id={`file-upload-onboarding-${index}`}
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
                                handleArtifactChange(index, 'url', event.target.result); // Base64 data URL
                                handleArtifactChange(index, 'fileName', file.name);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <label
                          htmlFor={`file-upload-onboarding-${index}`}
                          className="flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-red-500 bg-white p-4 rounded-xl cursor-pointer transition-all gap-1.5"
                        >
                          <Upload size={16} className="text-slate-400" />
                          <span className="text-[11px] text-slate-500 font-bold text-center">
                            {artifact.fileName ? `Replace: ${artifact.fileName}` : 'Click to Select Image / PDF / Doc'}
                          </span>
                        </label>
                        {artifact.url && (
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                              ✓ Attached: {artifact.fileName || 'file'}
                            </span>
                            {artifact.url.startsWith('data:image/') && (
                              <img src={artifact.url} className="w-8 h-8 object-cover rounded-md border border-slate-150" />
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                          {artifact.type === 'text' ? 'Code Snippet / Description' : 'Artifact Link / Image URL'}
                        </label>
                        {artifact.type === 'text' ? (
                          <textarea
                            value={artifact.url}
                            onChange={e => handleArtifactChange(index, 'url', e.target.value)}
                            placeholder="// Paste code block or project summary here..."
                            rows="3"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-red-500 transition-all placeholder-slate-400 text-xs font-mono"
                          />
                        ) : (
                          <input
                            type="text"
                            value={artifact.url}
                            onChange={e => handleArtifactChange(index, 'url', e.target.value)}
                            placeholder={artifact.type === 'image' ? 'Paste direct Image URL (e.g. Unsplash)' : 'e.g. https://github.com/user/repo'}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-red-500 transition-all placeholder-slate-400 text-sm font-semibold"
                          />
                        )}
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Caption</label>
                    <input
                      type="text"
                      value={artifact.caption}
                      onChange={e => handleArtifactChange(index, 'caption', e.target.value)}
                      placeholder="e.g. Design Case Study or NextJS Boilerplate core setup"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-red-500 transition-all placeholder-slate-400 text-sm font-semibold"
                    />
                  </div>
                </div>
              ))}
            </div>

            {errors.artifacts && <p className="text-red-500 text-xs mt-1">{errors.artifacts}</p>}
          </div>
        )}
      </div>

      {/* Footer Buttons */}
      <div className="flex gap-4 border-t border-slate-100 pt-4 mt-auto relative z-10 select-none">
        {step > 1 && (
          <button
            type="button"
            onClick={prevStep}
            className="flex-1 bg-white border border-slate-200 hover:border-slate-350 hover:text-slate-850 text-slate-500 py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all text-sm"
          >
            <ArrowLeft size={16} /> Back
          </button>
        )}
        
        {step < 4 ? (
          <button
            type="button"
            onClick={nextStep}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all text-sm shadow-md shadow-red-500/10"
          >
            Continue <ArrowRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all text-sm shadow-md shadow-red-500/10"
          >
            Complete Setup
          </button>
        )}
      </div>
    </div>
  );
}
