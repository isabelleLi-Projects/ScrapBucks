import { useCallback, useRef } from "react";
import { RecyclingLocations } from "../../../shared/types/recyclingLocations";
export function useMapPressHandlers(
  onSelectLocation: (location: RecyclingLocations) => void,
  onClearSelection: () => void
) {
    const markerWasPressed = useRef(false);
    const markerResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);


    const handleMarkerPress = useCallback(
        (location: RecyclingLocations) => {
          if (markerResetTimer.current !== null) {
            clearTimeout(markerResetTimer.current);
          }
    
          markerWasPressed.current = true;
          onSelectLocation(location);

          markerResetTimer.current = setTimeout(() => {
            markerWasPressed.current = false;
            markerResetTimer.current = null;
          }, 1000);
        },
        [onSelectLocation]
      );

    const handleMapPress = useCallback(() => {
      if (markerWasPressed.current) {
        markerWasPressed.current = false;
        if (markerResetTimer.current !== null) {
          clearTimeout(markerResetTimer.current);
          markerResetTimer.current = null;
        }
        return;
      }
  
      onClearSelection();
    }, [onClearSelection]);

    const markMarkerPressed = useCallback(() => {
      if (markerResetTimer.current !== null) {
        clearTimeout(markerResetTimer.current);
      }

      markerWasPressed.current = true;

      markerResetTimer.current = setTimeout(() => {
        markerWasPressed.current = false;
        markerResetTimer.current = null;
      }, 1000);
    }, []);

  return {
    handleMarkerPress,
    handleMapPress,
    markMarkerPressed,
  };
}