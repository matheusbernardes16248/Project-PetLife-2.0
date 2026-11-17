import { NavigationContext } from "@react-navigation/native";
import { useCallback, useContext, useEffect, useRef } from "react";

export function useFocusedReload(
  load: (options?: { showSpinner?: boolean }) => void | Promise<void>,
  userId: string | undefined,
) {
  const navigation = useContext(NavigationContext);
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

  useEffect(() => {
    if (!navigation) {
      runLoad();
      return;
    }

    const unsubscribe = navigation.addListener("focus", runLoad);
    if (navigation.isFocused()) {
      runLoad();
    }
    return unsubscribe;
  }, [navigation, runLoad]);
}
