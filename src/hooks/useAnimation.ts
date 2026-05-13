import { useState, useCallback, useEffect } from 'react';

export function useAnimation() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationType, setAnimationType] = useState<'move' | 'win' | 'shake' | null>(null);

  const animate = useCallback((type: 'move' | 'win' | 'shake') => {
    setIsAnimating(true);
    setAnimationType(type);
    
    setTimeout(() => {
      setIsAnimating(false);
      setAnimationType(null);
    }, type === 'win' ? 1000 : 300);
  }, []);

  const getAnimationClass = useCallback(() => {
    if (!isAnimating || !animationType) return '';
    
    switch (animationType) {
      case 'move':
        return 'animate-pulse';
      case 'win':
        return 'animate-bounce';
      case 'shake':
        return 'animate-shake';
      default:
        return '';
    }
  }, [isAnimating, animationType]);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }
      .animate-shake {
        animation: shake 0.3s ease-in-out;
      }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  return { animate, getAnimationClass, isAnimating };
}
