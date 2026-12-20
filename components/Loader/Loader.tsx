import styles from './Loader.module.css';

interface LoaderProps {
    className?: string;
}

export default function Loader({ className }: LoaderProps) {
    const loaderClassName = [styles.loader, className].filter(Boolean).join(" ");
    return (
        <div className={loaderClassName}
            role="status" aria-live="polite">
            <span className={styles.spinner}
                aria-hidden="true"></span>
            <span className={styles.text}>Завантаження...</span>
        </div>
    );
}