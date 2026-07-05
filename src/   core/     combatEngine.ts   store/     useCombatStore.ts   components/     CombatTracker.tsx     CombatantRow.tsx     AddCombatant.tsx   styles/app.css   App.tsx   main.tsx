src/
  core/
    combatEngine.ts
  store/
    useCombatStore.ts
  components/
    CombatTracker.tsx
    CombatantRow.tsx
    AddCombatant.tsx
  styles/
    app.css
  App.tsx
  main.tsx
export type Combatant = {
  id: string;
  name: string;
  initiative: number;
};

export type CombatState = {
  round: number;
  currentIndex: number;
  combatants: Combatant[];
};

export const sortCombatants = (list: Combatant[]) =>
  [...list].sort((a, b) => b.initiative - a.initiative);
import { create } from "zustand";
import { nanoid } from "nanoid";
import { Combatant, sortCombatants } from "../core/combatEngine";

type State = {
  round: number;
  currentIndex: number;
  combatants: Combatant[];

  addCombatant: (name: string, initiative: number) => void;
  nextTurn: () => void;
  prevTurn: () => void;
  reorder: (items: Combatant[]) => void;
};

export const useCombatStore = create<State>((set, get) => ({
  round: 1,
  currentIndex: 0,
  combatants: [],

  addCombatant: (name, initiative) => {
    const newList = sortCombatants([
      ...get().combatants,
      { id: nanoid(), name, initiative },
    ]);

    set({ combatants: newList });
  },

  nextTurn: () => {
    const { currentIndex, combatants, round } = get();

    if (combatants.length === 0) return;

    if (currentIndex + 1 >= combatants.length) {
      set({
        currentIndex: 0,
        round: round + 1,
      });
    } else {
      set({ currentIndex: currentIndex + 1 });
    }
  },

  prevTurn: () => {
    const { currentIndex, combatants } = get();

    if (combatants.length === 0) return;

    if (currentIndex - 1 < 0) {
      set({ currentIndex: combatants.length - 1 });
    } else {
      set({ currentIndex: currentIndex - 1 });
    }
  },

  reorder: (items) => set({ combatants: items }),
}));
import CombatTracker from "./components/CombatTracker";
import "./styles/app.css";

export default function App() {
  return <CombatTracker />;
}
import { useCombatStore } from "../store/useCombatStore";
import CombatantRow from "./CombatantRow";
import AddCombatant from "./AddCombatant";

export default function CombatTracker() {
  const { combatants, round, nextTurn, prevTurn, currentIndex } =
    useCombatStore();

  return (
    <div className="container">
      <h1>ROUND {round}</h1>

      <div className="list">
        {combatants.map((c, i) => (
          <CombatantRow
            key={c.id}
            combatant={c}
            active={i === currentIndex}
          />
        ))}
      </div>

      <AddCombatant />

      <div className="controls">
        <button onClick={prevTurn}>Previous</button>
        <button onClick={nextTurn}>Next Turn</button>
      </div>
    </div>
  );
}
import { Combatant } from "../core/combatEngine";

export default function CombatantRow({
  combatant,
  active,
}: {
  combatant: Combatant;
  active: boolean;
}) {
  return (
    <div className={`row ${active ? "active" : ""}`}>
      <span>{active ? "▶" : ""}</span>
      <span>{combatant.name}</span>
      <span>{combatant.initiative}</span>
    </div>
  );
}
import { useState } from "react";
import { useCombatStore } from "../store/useCombatStore";

export default function AddCombatant() {
  const add = useCombatStore((s) => s.addCombatant);

  const [name, setName] = useState("");
  const [init, setInit] = useState(10);

  return (
    <div className="add">
      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="number"
        value={init}
        onChange={(e) => setInit(Number(e.target.value))}
      />

      <button
        onClick={() => {
          add(name, init);
          setName("");
        }}
      >
        Add
      </button>
    </div>
  );
}
body {
  font-family: sans-serif;
  background: #1c1c1c;
  color: white;
}

.container {
  max-width: 500px;
  margin: auto;
  padding: 20px;
}

.list {
  margin: 10px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  border-bottom: 1px solid #333;
}

.active {
  background: #3b3b5c;
  font-weight: bold;
}

.controls {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}

.add {
  display: flex;
  gap: 5px;
  margin-top: 10px;
}
npm run dev
