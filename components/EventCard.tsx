"use client";

import { Heart, Star } from "lucide-react";

type Props = {
  id: string;
  date: string;
  price: string;
  title: string;
  location: string;
  rating: string;
  bg: string;
  imageUrl?: string | null;
  badge?: string;
  bookmarked: boolean;
  onToggleBookmark: (id: string) => void;
};

export default function EventCard({ 
  id, date, price, title, location, rating, bg, imageUrl, badge, 
  bookmarked, onToggleBookmark 
}: Props) {
  return (
    <div className="group cursor-pointer">
      <div className={`relative aspect-square rounded-2xl overflow-hidden mb-3 ${bg}`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Event banner"
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {badge && (
          <span className="absolute top-3 left-3 bg-white text-black text-[11px] font-bold px-2 py-0.5 rounded">
            {badge}
          </span>
        )}

        <button
          onClick={(e) => { e.preventDefault(); onToggleBookmark(id); }}
          className="absolute top-3 right-3 text-white drop-shadow"
        >
          <Heart size={20} className={bookmarked ? "fill-rose-500 stroke-rose-500" : ""} />
        </button>

        <div className="absolute bottom-3 left-3 text-white">
          <p className="font-bold text-lg leading-tight">{date}</p>
          <p className="text-sm text-white/80">{price}</p>
        </div>
      </div>

      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold truncate group-hover:underline">{title}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{location}</p>
        </div>
        <div className="flex items-center gap-1 text-sm font-medium shrink-0">
          <Star size={13} className="fill-black" />
          {rating}
        </div>
      </div>
    </div>
  );
}
