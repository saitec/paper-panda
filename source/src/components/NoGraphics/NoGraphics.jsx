import styles from "../IntroScreen/IntroScreen.module.scss";

// Shown when the browser can start neither WebGL 2 nor WebGPU
// (for example, graphics acceleration is switched off).
const NoGraphics = () => (
  <div className={styles.introScreen}>
    <div className={styles.introScreenContent}>
      <p>This ride needs your browser's graphics, and they're switched off.</p>
      <p>Turn on graphics acceleration in your browser settings, then relaunch it.</p>
      <a href="https://saitec.github.io/paper-panda/" target="_blank" rel="noreferrer" style={{ color: "inherit", fontWeight: 600 }}>
        See how it was made instead
      </a>
    </div>
  </div>
);

export default NoGraphics;
