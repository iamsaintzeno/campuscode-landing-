const easeOut = [0.22, 1, 0.36, 1];

// Text-visibility fix (Dec 7): the blur-in entrance (opacity 0 + blur 6-8px)
// left dashboard text blurred / unreadable on mobile — the animation would
// stall mid-flight and the text never sharpened. The dashboard now renders
// fully visible from the first paint: no blur, no fade, no offset.
// The transition props are kept so call sites need no changes.
export function entranceMotion(reducedMotion = false, index = 0) {
  const delay = reducedMotion ? 0 : Math.min(index * 0.055, 0.22);
  return {
    initial: { opacity: 1, filter: 'blur(0px)' },
    animate: { opacity: 1, filter: 'blur(0px)' },
    transition: { duration: reducedMotion ? 0 : 0.68, ease: easeOut, delay },
  };
}

export function pageEntrance(reducedMotion = false) {
  return {
    initial: { opacity: 1, y: 0, filter: 'blur(0px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: reducedMotion ? 0 : 0.72, ease: easeOut },
  };
}
