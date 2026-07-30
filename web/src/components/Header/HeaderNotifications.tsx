import BellIcon from "@/assets/icons/bell.svg";

type Props = {
  href: string;
  label: string;
};

export function HeaderNotifications({ href, label }: Props) {
  return (
    <a href={href} className="header-icon-btn" aria-label={label}>
      <BellIcon className="header-icon-btn__icon" aria-hidden />
    </a>
  );
}
