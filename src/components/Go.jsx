import { Link } from 'react-router-dom'

// A link to a page of this site (/about), a place on the page (#enquire) or anywhere else.
export function Go({ to, children, ...props }) {
  if (to.startsWith('/') && !to.startsWith('/media/')) return <Link to={to} {...props}>{children}</Link>
  if (/^https?:/.test(to)) return <a href={to} target="_blank" rel="noreferrer" {...props}>{children}</a>
  if (/^(#|mailto:|tel:)/.test(to)) return <a href={to.replace(/\s/g, '')} {...props}>{children}</a>
  return <span {...props}>{children}</span>
}

// A button or link that an admin can leave empty.
export function Action({ button, className = 'btn btn-primary' }) {
  return button ? <Go to={button.to} className={className}>{button.label}</Go> : null
}
