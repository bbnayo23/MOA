// Primitives: the small building blocks every screen shares.
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, Ref } from 'react';
import { sfx } from '../../services/sound';
import { Icon, type IconName } from './Icon';
import * as s from './primitives.css';

export { Icon, type IconName } from './Icon';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof s.button;
  size?: 'small' | 'medium' | 'large';
  block?: boolean;
  icon?: IconName;
}

export function Button({ variant = 'primary', size = 'medium', block, icon, className, children, onClick, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={cx(s.button[variant], size === 'large' && s.large, size === 'small' && s.small, block && s.block, className)}
      onClick={(e) => {
        sfx.tap();
        onClick?.(e);
      }}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'small' ? 18 : 22} />}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  badge?: number | string;
  ref?: Ref<HTMLButtonElement>;
}

export function IconButton({ icon, label, badge, className, onClick, ref, ...rest }: IconButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cx(s.iconButton, className)}
      onClick={(e) => {
        sfx.tap();
        onClick?.(e);
      }}
      {...rest}
    >
      <Icon name={icon} size={24} />
      {badge ? <span className={s.badge}>{badge}</span> : null}
    </button>
  );
}

export function ProgressBar({ value, color, label }: { value: number; color: string; label: string }) {
  const v = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className={s.progress} role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className={s.progressFill} style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={s.input} {...props} />;
}

/** On/off switch (the spec's Checkbox, as a switch for thumbs). */
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange(v: boolean): void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={s.toggle}
      onClick={() => {
        sfx.tap();
        onChange(!checked);
      }}
    >
      <span className={s.knob} />
    </button>
  );
}

/** One choice in a group (the spec's Radio, as a chip). */
export function Chip({ selected, onClick, children, disabled, label }: { selected: boolean; onClick(): void; children: ReactNode; disabled?: boolean; label?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      disabled={disabled}
      className={s.chip}
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      {children}
    </button>
  );
}
