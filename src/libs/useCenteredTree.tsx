import { useCallback, useState } from "react";

export const useCenteredTree = () => {
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const containerRef = useCallback((containerElem: HTMLDivElement | null) => {
    if (containerElem !== null) {
      const { height } = containerElem.getBoundingClientRect();
      setTranslate({ x: 180, y: height / 2 });
    }
  }, []);
  return [translate, containerRef];
};
