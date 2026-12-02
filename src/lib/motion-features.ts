import { domAnimation } from "motion/react";

// Loaded on demand by MotionProvider (LazyMotion), so the animation engine
// is not in the JavaScript every page downloads up front. domAnimation
// covers enter/exit animations, variants and hover/tap gestures; the cart
// drawer's swipe uses its own pointer handling, so domMax is not needed.
export default domAnimation;
