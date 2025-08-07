interface CategoryCardProps {
  icon: string
  title: string
  subtitle?: string
  isActive?: boolean
  onClick?: () => void
}

export function CategoryCard({ icon, title, subtitle, isActive, onClick }: CategoryCardProps) {
  return (
    <div
      onClick={onClick}
      className={`floating-card p-4 text-center cursor-pointer group ${
        isActive ? 'neon-gradient text-black' : ''
      }`}
    >
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className={`font-semibold text-sm ${isActive ? 'text-black' : 'text-white'}`}>
        {title}
      </h3>
      {subtitle && (
        <p className={`text-xs mt-1 ${isActive ? 'text-black/70' : 'text-white/50'}`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}