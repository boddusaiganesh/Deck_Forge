import { useEffect, useRef, useCallback, RefObject } from 'react';

export function useDragAndDrop<T extends HTMLElement>(options?: {
  onDragStart?: (data: any) => void;
  onDragEnd?: (data: any) => void;
  onDrop?: (data: any) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDataRef = useRef<any>(null);
  const dropRef = useRef<T>(null);

  const handleDragStart = useCallback((data: any) => {
    setIsDragging(true);
    dragDataRef.current = data;
    options?.onDragStart?.(data);
  }, [options]);

  const handleDragEnd = useCallback((data?: any) => {
    setIsDragging(false);
    options?.onDragEnd?.(data || dragDataRef.current);
    dragDataRef.current = null;
  }, [options]);

  const handleDrop = useCallback((data: any) => {
    options?.onDrop?.(data || dragDataRef.current);
    setIsDragging(false);
    dragDataRef.current = null;
  }, [options]);

  return {
    dropRef,
    isDragging,
    dragData: dragDataRef.current,
    handleDragStart,
    handleDragEnd,
    handleDrop,
  };
}

export function useDropZone<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options?: {
    onDrop?: (data: any) => void;
    onDragEnter?: () => void;
    onDragLeave?: () => void;
    accepts?: string[];
  }
) {
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsOver(true);
      options?.onDragEnter?.();
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.relatedTarget === null) {
        setIsOver(false);
        options?.onDragLeave?.();
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsOver(false);
      
      const data = e.dataTransfer?.getData('application/json');
      if (data) {
        try {
          const parsed = JSON.parse(data);
          options?.onDrop?.(parsed);
        } catch {
          options?.onDrop?.(data);
        }
      }
    };

    element.addEventListener('dragenter', handleDragEnter);
    element.addEventListener('dragleave', handleDragLeave);
    element.addEventListener('dragover', handleDragOver);
    element.addEventListener('drop', handleDrop);

    return () => {
      element.removeEventListener('dragenter', handleDragEnter);
      element.removeEventListener('dragleave', handleDragLeave);
      element.removeEventListener('dragover', handleDragOver);
      element.removeEventListener('drop', handleDrop);
    };
  }, [ref, options]);

  return { isOver };
}

function useState<T>(initial: T): [T, React.Dispatch<React.SetStateAction<T>> {
  return [initial, () => {}] as any;
}
