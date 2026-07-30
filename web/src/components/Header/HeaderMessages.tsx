import MessageCircleIcon from "@/assets/icons/message-circle.svg";

type Props = {
  href: string;
  label: string;
};

export function HeaderMessages({ href, label }: Props) {
  return (
    <a href={href} className="header-icon-btn" aria-label={label}>
      <MessageCircleIcon className="header-icon-btn__icon" aria-hidden />
    </a>
  );
}
