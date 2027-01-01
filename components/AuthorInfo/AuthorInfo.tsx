import Image from 'next/image';
import css from './AuthorInfo.module.css';

interface AuthorInfoProps {
  avatarUrl?: string | null;
  name: string;
  articlesAmount: number;
}

export default function AuthorInfo({
  avatarUrl,
  name,
  articlesAmount
}: AuthorInfoProps) {
  return (
    <>
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={name}
          width={199}
          height={199}
          className={css.avatar}
          unoptimized
        />
      ) : (
        <span className={`${css.avatar} ${css.fallback}`} aria-hidden="true">
          {name.trim().charAt(0).toUpperCase() || '?'}
        </span>
      )}
      <div>
        <h1 className={css.name}>{name}</h1>
        <p className={css.saved}>
          Опубліковано статей:{' '}
          <span className={css.span}>{articlesAmount}</span>
        </p>
      </div>
    </>
  );
}
