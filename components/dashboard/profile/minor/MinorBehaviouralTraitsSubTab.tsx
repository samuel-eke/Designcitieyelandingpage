"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HeartHandshake,
  Laptop,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import {
  OBSERVER_ROLES,
  STANDOUT_TRAIT_CATEGORIES,
  type BehaviouralTraitObservation,
  type StandoutTraitCategoryId,
} from "@/lib/types/profile";
import {
  addLocalBehaviouralTrait,
  getLocalBehaviouralTraits,
} from "@/lib/services/childProfileService";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
  ProfileEmptyState,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

const CATEGORY_ICONS: Record<StandoutTraitCategoryId, LucideIcon> = {
  leadership: Star,
  creativity: Palette,
  stem: FlaskConical,
  diligence: BookOpen,
  civic: HeartHandshake,
  integrity: ShieldCheck,
};

interface MinorBehaviouralTraitsSubTabProps {
  citizenCode: string;
  childName: string;
  onDirtyChange: (dirty: boolean) => void;
}

export function MinorBehaviouralTraitsSubTab({
  citizenCode,
  childName,
  onDirtyChange,
}: MinorBehaviouralTraitsSubTabProps) {
  const [traits, setTraits] = useState<BehaviouralTraitObservation[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<StandoutTraitCategoryId>("stem");
  const [observerRole, setObserverRole] = useState<string>(OBSERVER_ROLES[0]);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  useEffect(() => {
    setTraits(getLocalBehaviouralTraits(citizenCode));
    setNote("");
    setNoteError(null);
  }, [citizenCode]);

  useEffect(() => {
    onDirtyChange(note.trim().length > 0);
    return () => onDirtyChange(false);
  }, [note, onDirtyChange]);

  const handleRecordTrait = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setNoteError("Please provide a short description or context of the trait.");
      return;
    }

    const updated = addLocalBehaviouralTrait(citizenCode, {
      category: selectedCategory,
      observerRole,
      note: note.trim(),
    });
    setTraits(updated);
    setNote("");
    setNoteError(null);
    const meta = STANDOUT_TRAIT_CATEGORIES.find((c) => c.key === selectedCategory);
    toast.success(`Observation for ${meta?.label ?? "trait"} recorded!`);
  };

  return (
    <div className="space-y-6">
      {/* Logger Form Card */}
      <form
        onSubmit={handleRecordTrait}
        className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
      >
        <TrackSectionHeader
          icon={Sparkles}
          iconBg="bg-amber-50"
          iconColor="text-amber-700"
          title="Behavioural & Character Traits"
          subtitle={`Record positive character milestones, outstanding civic behavior, and scholastic traits for ${childName}.`}
          badge={
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
              <Laptop className="w-3 h-3" />
              Saved locally in this browser
            </span>
          }
        />

        {/* Category Chips */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-stone-700">
            Select Trait Category
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {STANDOUT_TRAIT_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.key];
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? `${cat.bgClass} ${cat.borderClass} ring-1 ring-current/15`
                      : "bg-white border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isSelected ? cat.colorClass : "text-stone-400"
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold ${
                        isSelected ? cat.colorClass : "text-stone-800"
                      }`}
                    >
                      {cat.label}
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Observer / Source
            </label>
            <select
              value={observerRole}
              onChange={(e) => setObserverRole(e.target.value)}
              className={PROFILE_SELECT_CLASS}
            >
              {OBSERVER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-xs font-bold text-stone-700">
              Observation Context &amp; Notes <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (noteError) setNoteError(null);
              }}
              placeholder="e.g. Demonstrated outstanding patience mentoring younger classmates in mathematics."
              className={PROFILE_INPUT_CLASS}
            />
            {noteError && (
              <p className="text-xs text-red-600 font-medium">{noteError}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-stone-100">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Record Trait Observation</span>
          </button>
        </div>
      </form>

      {/* Logged Traits History */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold font-serif text-stone-900">
            Logged Character Observations ({traits.length})
          </h4>
        </div>

        {traits.length === 0 ? (
          <ProfileEmptyState
            icon={Award}
            iconBg="bg-amber-50"
            iconColor="text-amber-700"
            title="No observations logged yet"
            description="Celebrate character, leadership, and curiosity by recording the first observation above."
          />
        ) : (
          <div className="space-y-3">
            {traits.map((trait) => {
              const catMeta =
                STANDOUT_TRAIT_CATEGORIES.find((c) => c.key === trait.category) ??
                STANDOUT_TRAIT_CATEGORIES[0];
              const Icon = CATEGORY_ICONS[catMeta.key];
              const dateStr = trait.dateRecorded.split("T")[0];

              return (
                <div
                  key={trait.id}
                  className="flex items-start gap-3.5 p-4 rounded-xl bg-stone-50/80 border border-stone-200/70"
                >
                  <div
                    className={`p-2.5 rounded-xl shrink-0 ${catMeta.bgClass} ${catMeta.colorClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-stone-900">
                        {catMeta.label}
                      </span>
                      <span className="text-[11px] font-mono text-stone-400">
                        {dateStr}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-green-700">
                      Observer: {trait.observerRole}
                    </p>
                    <p className="text-xs text-stone-700 leading-relaxed">
                      {trait.note}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
