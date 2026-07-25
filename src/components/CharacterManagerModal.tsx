import React, { useState } from 'react';
import { X, Plus, Trash2, User, UserCheck, ShieldCheck, Sparkles, Save, CheckCircle2 } from 'lucide-react';
import { CharacterProfile, Language } from '../types';

interface CharacterManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  characters: CharacterProfile[];
  mainCharacterRef?: string;
  onSaveCharacters: (characters: CharacterProfile[], mainRef: string) => void;
  language?: Language;
}

export const CharacterManagerModal: React.FC<CharacterManagerModalProps> = ({
  isOpen,
  onClose,
  characters: initialCharacters,
  mainCharacterRef = '',
  onSaveCharacters,
  language = 'en',
}) => {
  const isAr = language === 'ar';
  const [characterList, setCharacterList] = useState<CharacterProfile[]>(
    initialCharacters.length > 0
      ? initialCharacters
      : [
          {
            id: 'char_hero_1',
            name: 'Leo the Young Lion',
            role: 'hero',
            ageGroup: '6 year old child',
            visualDescription: 'Cute Pixar 3D young lion, fluffy golden mane, big expressive warm brown eyes',
            clothingDetails: 'Teal hooded sweater with tiny yellow star badge, bright red sneakers',
            hairOrFur: 'Golden soft fur, fluffy white tail tip',
            distinctiveFeatures: 'Yellow star badge on chest, gentle playful smile',
          },
        ]
  );

  const [mainRefText, setMainRefText] = useState(mainCharacterRef || characterList[0]?.visualDescription || '');
  const [editingId, setEditingId] = useState<string | null>(characterList[0]?.id || null);

  if (!isOpen) return null;

  const handleAddCharacter = () => {
    const newChar: CharacterProfile = {
      id: `char_${Date.now()}`,
      name: isAr ? 'شخصية جديدة' : 'New Hero Character',
      role: 'sidekick',
      ageGroup: '7 year old',
      visualDescription: isAr ? 'شخصية كرتونية لطيفة بملابس مبهجة' : 'Cute animated character with cheerful vibrant clothing',
      clothingDetails: 'Blue overalls and yellow cap',
      distinctiveFeatures: 'Star badge',
    };
    setCharacterList([...characterList, newChar]);
    setEditingId(newChar.id);
  };

  const handleUpdateCharacter = (id: string, updated: Partial<CharacterProfile>) => {
    const newList = characterList.map((c) => (c.id === id ? { ...c, ...updated } : c));
    setCharacterList(newList);
  };

  const handleDeleteCharacter = (id: string) => {
    const newList = characterList.filter((c) => c.id !== id);
    setCharacterList(newList);
    if (editingId === id) {
      setEditingId(newList[0]?.id || null);
    }
  };

  const handleSave = () => {
    onSaveCharacters(characterList, mainRefText);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-xl animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 bg-slate-900 border border-purple-500/30 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <UserCheck className="w-6 h-6 text-purple-400" />
            </span>
            <div>
              <h3 className="text-lg font-black text-white dir-auto flex items-center gap-2">
                <span>{isAr ? 'إدارة قفل أشكال الشخصيات (Character Consistency)' : 'Character Consistency & Profiles Lock'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {isAr
                  ? 'تثبيت وملامح وملابس وعمر الشخصية عبر كافة مشاهد القصة في الصور'
                  : 'Lock facial features, outfit, body structure, and age across all generated scenes.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[65vh]">
          {/* Main Global Reference Prompt Lock */}
          <div className="bg-purple-950/30 p-4 rounded-2xl border border-purple-500/30 space-y-2">
            <label className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'مرجع الشخصية الرئيسي الثابت (Global Prompt Lock):' : 'Main Locked Character Visual Prompt:'}</span>
            </label>
            <textarea
              value={mainRefText}
              onChange={(e) => setMainRefText(e.target.value)}
              rows={2}
              placeholder="e.g. Cute Pixar 3D young lion with fluffy golden mane, teal hooded sweater with yellow star badge, red sneakers"
              className="w-full bg-slate-950 border border-purple-500/30 rounded-xl p-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-purple-400"
            />
            <p className="text-[11px] text-purple-300/80 italic">
              {isAr
                ? 'يتم دمج هذا المرجع تلقائياً في مطالب كافة مشاهد القصة لمنع تغير الملامح.'
                : 'This visual reference is automatically locked into all scene image prompts.'}
            </p>
          </div>

          {/* Multi-Character Profiles List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                <User className="w-4 h-4 text-amber-400" />
                <span>{isAr ? 'قائمة شخصيات القصة:' : 'Story Character Profiles:'}</span>
              </h4>
              <button
                type="button"
                onClick={handleAddCharacter}
                className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1 transition-all"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>{isAr ? 'إضافة شخصية ثانوية' : 'Add Character'}</span>
              </button>
            </div>

            {/* Character Cards Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {characterList.map((char) => (
                <div
                  key={char.id}
                  onClick={() => setEditingId(char.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    editingId === char.id
                      ? 'bg-slate-800/90 border-purple-500 shadow-lg'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 font-black text-sm">
                      {char.name ? char.name.charAt(0).toUpperCase() : 'C'}
                    </div>
                    <div>
                      <h5 className="text-xs font-extrabold text-white dir-auto">{char.name}</h5>
                      <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-bold uppercase">
                        {char.role}
                      </span>
                    </div>
                  </div>

                  {characterList.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCharacter(char.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Active Selected Character Edit Form */}
            {editingId && (
              <div className="p-4 sm:p-5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3.5 animate-fade-in">
                {(() => {
                  const char = characterList.find((c) => c.id === editingId);
                  if (!char) return null;
                  return (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-slate-300 mb-1 block">{isAr ? 'اسم الشخصية:' : 'Character Name:'}</label>
                          <input
                            type="text"
                            value={char.name}
                            onChange={(e) => handleUpdateCharacter(char.id, { name: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-400"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-300 mb-1 block">{isAr ? 'دور الشخصية:' : 'Character Role:'}</label>
                          <select
                            value={char.role}
                            onChange={(e) => handleUpdateCharacter(char.id, { role: e.target.value as any })}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-400"
                          >
                            <option value="hero">{isAr ? 'البطل الرئيسي (Main Hero)' : 'Main Hero'}</option>
                            <option value="sidekick">{isAr ? 'المرافق / الصديق (Sidekick)' : 'Sidekick'}</option>
                            <option value="antagonist">{isAr ? 'الخصم / الشرير (Antagonist)' : 'Antagonist'}</option>
                            <option value="friend">{isAr ? 'صديق محايد (Friend)' : 'Friend'}</option>
                            <option value="guide">{isAr ? 'المرشد / المعلم (Guide)' : 'Guide'}</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="font-bold text-slate-300 mb-1 block">{isAr ? 'الوصف البصري التفصيلي:' : 'Visual Specs Description:'}</label>
                        <textarea
                          value={char.visualDescription}
                          onChange={(e) => handleUpdateCharacter(char.id, { visualDescription: e.target.value })}
                          rows={2}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-purple-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-slate-300 mb-1 block">{isAr ? 'تفاصيل الملابس:' : 'Clothing Details:'}</label>
                          <input
                            type="text"
                            value={char.clothingDetails || ''}
                            onChange={(e) => handleUpdateCharacter(char.id, { clothingDetails: e.target.value })}
                            placeholder="e.g. Red jacket, blue jeans, white sneakers"
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-purple-400"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-300 mb-1 block">{isAr ? 'علامات أو إكسسوارات متميزة:' : 'Distinctive Features:'}</label>
                          <input
                            type="text"
                            value={char.distinctiveFeatures || ''}
                            onChange={(e) => handleUpdateCharacter(char.id, { distinctiveFeatures: e.target.value })}
                            placeholder="e.g. Star necklace, golden crown"
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-purple-400"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'تحديث تلقائي في Firebase' : 'Auto-saves to Firebase'}</span>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{isAr ? 'تطبيقات وتثبيت القفل' : 'Save Character Locks'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
