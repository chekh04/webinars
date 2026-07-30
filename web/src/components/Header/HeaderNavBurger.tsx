type Props = {
  isOpen: boolean;
  onToggle: () => void;
};

export function HeaderNavBurger({ isOpen, onToggle }: Props) {
  return (
    <button
      className={`nav-burger${isOpen ? " nav-burger--active" : ""}`}
      onClick={onToggle}
      aria-label="Toggle menu"
      aria-expanded={isOpen}
    >
      <span className="nav-burger__line" />
      <span className="nav-burger__line" />
      <span className="nav-burger__line" />
    </button>
  );
}
