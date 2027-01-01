import Container from "@/components/Container/Container";
import css from "./SimpleLayout.module.css";

export default function SimpleFooter() {
  return (
    <footer>
      <Container className={css.footer}>
        <p className={css.copyright}>© 2027 Щоденці</p>
      </Container>
    </footer>
  );
}
