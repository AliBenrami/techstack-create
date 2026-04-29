"use client";

import { create } from "zustand";

import { PRESET_MAP } from "./presets";
import {
  CATEGORY_ORDER,
  TECHNOLOGIES,
  TECHNOLOGY_MAP,
  type CategoryId,
  type ProjectModeId,
  type Technology,
  type TechnologyId,
} from "./stack-data";

const BOOT_PRESET_ID = "payments-saas";

export type Slot = {
  category: CategoryId;
  technologyId: TechnologyId;
};

type StackState = {
  mode: ProjectModeId;
  slots: Slot[];
  /** Last preset that was applied; used to highlight in the sidebar. */
  activePresetId: string;
};

type StackActions = {
  applyStack: (input: {
    mode: ProjectModeId;
    technologyIds: TechnologyId[];
    presetId?: string;
  }) => void;
  swapInCategory: (category: CategoryId, direction: 1 | -1) => void;
  removeSlot: (category: CategoryId) => void;
  addTechnology: (technologyId: TechnologyId) => void;
  setMode: (mode: ProjectModeId) => void;
  resetMode: () => void;
};

export type StackStore = StackState & StackActions;

const slotsFromIds = (ids: TechnologyId[]): Slot[] => {
  const seen = new Set<CategoryId>();
  const slots: Slot[] = [];

  for (const id of ids) {
    const tech = TECHNOLOGY_MAP[id];
    if (!tech) continue;
    if (seen.has(tech.category)) continue;
    slots.push({ category: tech.category, technologyId: id });
    seen.add(tech.category);
  }

  return slots.sort(
    (a, b) =>
      CATEGORY_ORDER.findIndex((c) => c.id === a.category) -
      CATEGORY_ORDER.findIndex((c) => c.id === b.category),
  );
};

export const alternativesFor = (
  category: CategoryId,
  mode: ProjectModeId,
): Technology[] =>
  TECHNOLOGIES.filter(
    (technology) =>
      technology.category === category && technology.modes.includes(mode),
  );

const bootPreset = PRESET_MAP[BOOT_PRESET_ID];

export const useStackStore = create<StackStore>((set) => ({
  mode: bootPreset?.mode ?? "blank-slate",
  slots: bootPreset ? slotsFromIds(bootPreset.techIds) : [],
  activePresetId: bootPreset?.id ?? "custom-blank",

  applyStack: ({ mode, technologyIds, presetId }) => {
    set({
      mode,
      slots: slotsFromIds(technologyIds),
      activePresetId: presetId ?? "",
    });
  },

  swapInCategory: (category, direction) => {
    set((state) => {
      const slot = state.slots.find((s) => s.category === category);
      if (!slot) return state;

      const candidates = alternativesFor(category, state.mode);
      if (candidates.length === 0) return state;

      const currentIdx = candidates.findIndex(
        (c) => c.id === slot.technologyId,
      );
      const nextIdx =
        (currentIdx + direction + candidates.length) % candidates.length;

      return {
        ...state,
        slots: state.slots.map((s) =>
          s.category === category
            ? { category, technologyId: candidates[nextIdx].id }
            : s,
        ),
        activePresetId: "",
      };
    });
  },

  removeSlot: (category) => {
    set((state) => ({
      ...state,
      slots: state.slots.filter((s) => s.category !== category),
      activePresetId: "",
    }));
  },

  addTechnology: (technologyId) => {
    set((state) => {
      const tech = TECHNOLOGY_MAP[technologyId];
      if (!tech) return state;

      const existing = state.slots.find((s) => s.category === tech.category);
      const nextSlots = existing
        ? state.slots.map((s) =>
            s.category === tech.category
              ? { category: tech.category, technologyId }
              : s,
          )
        : [
            ...state.slots,
            { category: tech.category, technologyId },
          ].sort(
            (a, b) =>
              CATEGORY_ORDER.findIndex((c) => c.id === a.category) -
              CATEGORY_ORDER.findIndex((c) => c.id === b.category),
          );

      return {
        ...state,
        slots: nextSlots,
        activePresetId: "",
      };
    });
  },

  setMode: (mode) => set({ mode }),

  resetMode: () => set({ mode: "blank-slate", slots: [], activePresetId: "" }),
}));

/** Convenience: technologies in canonical category order, derived from current slots. */
export const slotsToTechnologies = (slots: Slot[]): Technology[] =>
  slots
    .map((slot) => TECHNOLOGY_MAP[slot.technologyId])
    .filter((tech): tech is Technology => Boolean(tech));
