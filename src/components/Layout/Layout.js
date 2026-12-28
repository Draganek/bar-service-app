import withClass from "../../hoc/withClass";
import styles from "./Layout.module.css";

function Layout(props) {
  return (
    <div className={styles.layout}>
      <div>{props.menu}</div>
      <div className={styles.content}>{props.content}</div>
      <div>{props.footer}</div>
    </div>
  );
}

export default withClass(Layout, "layout");
