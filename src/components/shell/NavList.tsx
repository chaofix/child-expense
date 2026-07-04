/**
 * M-23 — רשימת ניווט משותפת לסרגל הצד (desktop) ולמגירה (mobile). כל קישור הוא
 * NavLink כדי לקבל aria-current="page" אוטומטית + מחוון פעילות ויזואלי.
 */
import { forwardRef } from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navItems';

export interface NavListProps {
  onNavigate?: () => void;
  className?: string;
}

/**
 * forwardRef על הפריט הראשון מאפשר להעביר פוקוס אליו בפתיחת המגירה (M-23 דורש
 * שהפוקוס הראשון בפתיחה ינחת על קישור הניווט הראשון).
 */
export const NavList = forwardRef<HTMLAnchorElement, NavListProps>(function NavList(
  { onNavigate, className },
  firstLinkRef,
) {
  return (
    <ul className={['shell-nav-list', className].filter(Boolean).join(' ')}>
      {NAV_ITEMS.map((item, index) => (
        <li key={item.to} className="shell-nav-list__item">
          <NavLink
            ref={index === 0 ? firstLinkRef : undefined}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              ['shell-nav-link', isActive ? 'shell-nav-link--active' : ''].filter(Boolean).join(' ')
            }
          >
            <item.Icon className="shell-nav-link__icon" />
            <span>{item.label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
});
