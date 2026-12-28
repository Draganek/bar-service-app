import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerContent}`}>
        <span>© {new Date().getFullYear()} Dragan Bar</span>
        <span>We pour, you pay.</span>
      </div>
    </footer>
  );
}
