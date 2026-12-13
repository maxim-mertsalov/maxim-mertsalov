"use client";

import { useState } from "react";

interface CommaListInputProps {
  value: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  className?: string;
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function CommaListInput({
  value,
  onChange,
  placeholder,
  className,
}: CommaListInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft ?? value.join(", ");

  return (
    <input
      type="text"
      value={displayValue}
      placeholder={placeholder}
      className={className}
      onFocus={() => setDraft(value.join(", "))}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        onChange(parseCommaList(next));
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
