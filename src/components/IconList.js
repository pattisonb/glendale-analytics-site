import { Check } from 'lucide-react';

/* A list with one icon per line. Items are strings (check mark) or
   { text, icon } where icon is a Lucide component. */
function IconList({ items, className = '' }) {
  return (
    <ul className={`icon-list ${className}`.trim()}>
      {items.map((item) => {
        const { text, icon: Icon = Check } = typeof item === 'string' ? { text: item } : item;
        return (
          <li key={text}>
            <Icon className="icon" aria-hidden="true" />
            <span>{text}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default IconList;
