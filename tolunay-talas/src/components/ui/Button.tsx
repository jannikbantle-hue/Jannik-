import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PointerEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useFinePointer } from '../../lib/hooks';

type Variant = 'gold' | 'ghost' | 'text';

interface Base {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  arrow?: boolean;
  full?: boolean;
}
type Props = Base &
  (
    | { to: string; href?: never; onClick?: never }
    | { href: string; to?: never; onClick?: never }
    | {
        onClick?: () => void;
        type?: 'button' | 'submit';
        disabled?: boolean;
        to?: never;
        href?: never;
      }
  );

const styles: Record<Variant, string> = {
  gold: 'bg-gold text-ink px-7 py-[1.05rem]',
  ghost:
    'border border-snow/25 text-snow px-7 py-[1.05rem] hover:border-gold hover:text-gold-light',
  text: 'text-gold-light py-2',
};

/** Schaltfläche mit magnetischem Hover – als Link, externer Link oder Button. */
export function Button(props: Props) {
  const { children, variant = 'gold', className = '', arrow = true, full } = props;
  const fine = useFinePointer();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const move = (e: PointerEvent<HTMLElement>) => {
    if (!fine || variant === 'text') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  const external = 'href' in props && props.href && /^https?:/.test(props.href);
  const Icon = external ? ArrowUpRight : ArrowRight;
  const cls = `group relative inline-flex items-center justify-center gap-3 overflow-hidden text-[0.7rem] font-bold uppercase tracking-[0.22em] transition-colors duration-500 ease-lux disabled:cursor-not-allowed disabled:opacity-60 ${
    full ? 'w-full' : ''
  } ${styles[variant]} ${className}`;

  const inner = (
    <>
      {variant === 'gold' && (
        <span className="absolute inset-0 origin-bottom scale-y-0 bg-gold-light transition-transform duration-500 ease-lux group-hover:scale-y-100" />
      )}
      {variant === 'text' && (
        <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-[0.35] bg-gold transition-transform duration-500 ease-lux group-hover:scale-x-100" />
      )}
      <span className="relative">{children}</span>
      {arrow && (
        <Icon
          aria-hidden="true"
          className="relative h-[0.95rem] w-[0.95rem] transition-transform duration-500 ease-lux group-hover:translate-x-1"
          strokeWidth={1.75}
        />
      )}
    </>
  );

  let el: ReactNode;
  if ('to' in props && props.to) {
    el = (
      <Link to={props.to} className={cls}>
        {inner}
      </Link>
    );
  } else if ('href' in props && props.href) {
    el = (
      <a
        href={props.href}
        className={cls}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {inner}
      </a>
    );
  } else {
    const p = props as Extract<Props, { type?: 'button' | 'submit' }>;
    el = (
      <button type={p.type ?? 'button'} onClick={p.onClick} disabled={p.disabled} className={cls}>
        {inner}
      </button>
    );
  }

  return (
    <motion.span
      className={full ? 'block' : 'inline-block'}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {el}
    </motion.span>
  );
}
