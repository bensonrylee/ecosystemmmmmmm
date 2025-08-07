import { User, Star, MapPin, Clock } from 'lucide-react'

interface ServiceCardProps {
  id: string
  title: string
  provider: string
  rating: number
  reviewCount: number
  price: string
  distance?: string
  availability?: string
  image?: string
  isVerified?: boolean
  onClick?: () => void
}

export function ServiceCard({
  title,
  provider,
  rating,
  reviewCount,
  price,
  distance,
  availability,
  isVerified,
  onClick
}: ServiceCardProps) {
  return (
    <div
      onClick={onClick}
      className="floating-card p-4 cursor-pointer group"
    >
      <div className="flex gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-xl neon-gradient flex items-center justify-center text-black font-bold">
          <User size={20} />
        </div>
        
        {/* Service Info */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-white group-hover:text-[#00FFAD] transition-colors">
              {title}
            </h3>
            {isVerified && (
              <span className="neon-green text-xs">✓</span>
            )}
          </div>
          
          <p className="text-sm text-white/70 mb-2 flex items-center gap-1">
            {provider} • <Star size={12} className="inline text-yellow-400 fill-yellow-400" /> {rating} ({reviewCount})
          </p>
          
          <div className="flex items-center justify-between">
            <span className="neon-blue font-semibold">{price}</span>
            <div className="flex items-center gap-3">
              {distance && (
                <span className="text-xs text-white/50 flex items-center gap-1">
                  <MapPin size={10} /> {distance}
                </span>
              )}
              {availability && (
                <span className="text-xs neon-green flex items-center gap-1">
                  <Clock size={10} /> {availability}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}