import { Icon, type IconName } from './icons';

export function EmptyState({ icon = 'inbox', title, text }: { icon?: IconName; title: string; text?: string }) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon name={icon} size={22} />
      </span>
      <strong>{title}</strong>
      {text ? <span>{text}</span> : null}
    </div>
  );
}
