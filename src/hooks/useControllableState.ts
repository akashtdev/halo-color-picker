import { useCallback, useRef, useState } from 'react';

export function useControllableState<T>(options: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}): [T, (next: T) => void] {
  const { value, defaultValue, onChange } = options;
  const controlled = value !== undefined;

  const [internal, setInternal] = useState(defaultValue);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const current = controlled ? (value as T) : internal;

  const commit = useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );

  return [current, commit];
}
