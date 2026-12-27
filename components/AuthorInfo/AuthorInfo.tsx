import Image from 'next/image';
import css from './AuthorInfo.module.css';

interface AuthorInfoProps {
  avatarUrl: string;
  name: string;
  saved: number;
}

export default function AuthorInfo({
  avatarUrl,
  name,
  saved
}: AuthorInfoProps) {
  return (
    <>
      <Image
        src={avatarUrl || ''}
        alt={name}
        width="199"
        height="199"
        className={css.avatar}
      ></Image>
      <div>
        <h2 className={css.name}>{name}</h2>
        <p className={css.saved}>
          Опубліковано статей:
          <span className={css.span}>{saved}</span>
        </p>
      </div>
    </>
  );
}
