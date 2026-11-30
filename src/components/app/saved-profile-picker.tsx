"use client";

import { useEffect, useId, useState } from "react";
import { listProfiles, type SavedProfile } from "@/lib/data/profiles";
import { useModule } from "@/lib/i18n/module";
import { assistantText } from "@/lib/i18n/modules/assistant";
import { Select } from "@/components/ui/form";

/**
 * Auswahl eines gespeicherten Kinderprofils (pseudonymisiert), um ein
 * Werkzeug damit vorzubelegen. Ohne gespeicherte Profile wird nichts angezeigt.
 */
export function SavedProfilePicker({
  value,
  onPick,
  className,
}: {
  value: string | null;
  onPick: (profile: SavedProfile | null) => void;
  className?: string;
}) {
  const T = useModule(assistantText);
  const id = useId();
  const [list, setList] = useState<SavedProfile[] | null>(null);
  useEffect(() => {
    let active = true;
    listProfiles().then((res) => {
      if (active) setList(res.ok ? res.data : []);
    });
    return () => {
      active = false;
    };
  }, []);
  if (!list || list.length === 0) return null;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-ink">
        {T.picker.label}
      </label>
      <Select
        id={id}
        value={value ?? ""}
        onChange={(e) => onPick(list.find((p) => p.id === e.target.value) ?? null)}
      >
        <option value="">{T.picker.none}</option>
        {list.map((p) => (
          <option key={p.id} value={p.id}>
            {p.pseudonym} · {T.picker.age(p.profile.ageYears)}
          </option>
        ))}
      </Select>
    </div>
  );
}
