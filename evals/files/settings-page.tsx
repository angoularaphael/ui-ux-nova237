// Fixture for eval 2 (improve, Tailwind). Behavior must be preserved.
import { useState } from "react";

type Settings = { emailNotifications: boolean; weeklyDigest: boolean; displayName: string; language: string };

export default function SettingsPage({ initial, onSave }: { initial: Settings; onSave: (s: Settings) => Promise<void> }) {
  const [s, setS] = useState(initial);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-2">Settings</h1>
      <div className="mb-3">
        <div className="text-xs text-gray-400">Display name</div>
        <input data-testid="display-name" className="border p-1 w-full" value={s.displayName}
               onChange={(e) => setS({ ...s, displayName: e.target.value })} />
      </div>
      <div className="mb-3">
        <div className="text-xs text-gray-400">Language</div>
        <select data-testid="language" className="border p-1" value={s.language}
                onChange={(e) => setS({ ...s, language: e.target.value })}>
          <option value="fr">Francais</option>
          <option value="en">English</option>
        </select>
      </div>
      <div className="mb-3 flex gap-2 items-center">
        <input type="checkbox" checked={s.emailNotifications}
               onChange={(e) => setS({ ...s, emailNotifications: e.target.checked })} />
        <span className="text-sm">Email notifications</span>
      </div>
      <div className="mb-3 flex gap-2 items-center">
        <input type="checkbox" checked={s.weeklyDigest}
               onChange={(e) => setS({ ...s, weeklyDigest: e.target.checked })} />
        <span className="text-sm">Weekly digest</span>
      </div>
      <button data-testid="save" className="bg-purple-500 text-white px-2 py-1 rounded-2xl shadow-xl" onClick={() => onSave(s)}>
        OK
      </button>
    </div>
  );
}
