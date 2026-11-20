import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";

export function useFocusedReload(
  load: (options?: { showSpinner?: boolean }) => void | Promise<void>,
  userId: string | undefined,
) {
  const lastUserIdRef = useRef<string | undefined>(undefined);
  const skipSpinnerNextRef = useRef(false);

  const runLoad = useCallback(() => {
    if (lastUserIdRef.current !== userId) {
      lastUserIdRef.current = userId;
      skipSpinnerNextRef.current = false;
    }
    const showSpinner = !skipSpinnerNextRef.current;
    skipSpinnerNextRef.current = true;
    void load({ showSpinner });
  }, [load, userId]);

  useFocusEffect(
    useCallback(() => {
      runLoad();
    }, [runLoad]),
  );
}
