interface TagPillProps {
  tag: string
  active?: boolean
  clickable?: boolean
  onClick?: () => void
}

export default function TagPill({ tag, active = false, clickable = false, onClick }: TagPillProps) {
  const className = [
    'tag-pill',
    clickable && 'tag-pill--clickable',
    active && 'tag-pill--active',
  ].filter(Boolean).join(' ')

  if (clickable) {
    return (
      <button 
        type="button"
        className={className}
        onClick={onClick}
      >
        {tag}
      </button>
    )
  }

  return <span className={className}>{tag}</span>
}

