/**
 * Purple-themed confetti burst for blame assignments.
 * Loaded dynamically and skipped under reduced-motion or Save-Data.
 */
import { shouldReduceMotion } from './motionGuards';

/** Default purple confetti when blame is assigned */
export function firePurpleConfetti() {
  if (shouldReduceMotion()) return;
  const purpleColors = ['#cc44ff', '#9900cc', '#ff66ff', '#7700aa', '#dd88ff'];

  void import('canvas-confetti').then(({ default: confetti }) => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.55 },
      colors: purpleColors,
      gravity: 0.9,
      scalar: 1.1,
      ticks: 120,
    });
  });
}

/** Big celebration burst for achievements */
export function fireAchievementConfetti() {
  if (shouldReduceMotion()) return;
  const colors = ['#cc44ff', '#ff0066', '#00ffff', '#ffcc00', '#ff66ff'];

  void import('canvas-confetti').then(({ default: confetti }) => {
    const end = Date.now() + 800;

    (function frame() {
      if (shouldReduceMotion()) return;
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  });
}
