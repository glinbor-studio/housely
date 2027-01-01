// The one transition of the app: short and without bounce. Motion explains a change (something appeared,
// was replaced or completed), it is never decoration. Reduced motion is honored by the MotionConfig of
// main.tsx.
export const FADE = { duration: 0.18, ease: 'easeOut' } as const
