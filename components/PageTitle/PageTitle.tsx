import css from './PageTitle.module.css';

interface PageTitleProps {
  children: React.ReactNode;
  className?: string;
}

export default function PageTitle({ children, className }: PageTitleProps) {
  return (
    <h1 className={`display-xl ${css.title} ${className ?? ''}`.trim()}>
      {children}
    </h1>
  );
}