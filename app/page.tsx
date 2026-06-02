"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";
import { listUpcomingEvents, registerForEvent, listUserRegistrations } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthContext";
import Link from "next/link";
import type { EventCategory } from "@/types";

type CardEvent = {
  id: string;
  date: string;
  price: string;
  title: string;
  location: string;
  rating: string;
  bg: string;
  badge?: string;
  imageUrl?: string | null;
};

type HeroEvent = {
  id: string;
  title: string;
  description: string;
  badge: string;
  bgColor: string;
};

const HERO_EVENTS: HeroEvent[] = [
  {
    id: "1",
    title: "City Lights Music Festival 2024",
    description: "Experience the magic of live music under the urban skyline with over 50 artists and immersive art installations.",
    badge: "Featured Event",
    bgColor: "bg-teal-900",
  },
  {
    id: "2",
    title: "Tech Innovation Summit 2026",
    description: "Join industry leaders and innovators for three days of cutting-edge technology discussions and networking opportunities.",
    badge: "Trending Now",
    bgColor: "bg-indigo-900",
  },
  {
    id: "3",
    title: "Global Art & Culture Expo",
    description: "Discover contemporary art from around the world featuring 200+ artists, interactive installations, and live performances.",
    badge: "Must See",
    bgColor: "bg-purple-900",
  },
  {
    id: "4",
    title: "Startup Networking Night",
    description: "Connect with entrepreneurs, investors, and innovators in an evening of meaningful conversations and collaboration.",
    badge: "Hot Event",
    bgColor: "bg-rose-900",
  },
];

export default function HomePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomePageContent />
    </Suspense>
  );
}

function HomePageContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [events, setEvents] = useState<CardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  // Get current category from URL params
  const categoryParam = searchParams.get('cat');
  const currentCategory = getCategoryFromParam(categoryParam);

  // Helper function to map URL params to category labels
  function getCategoryFromParam(param: string | null): string {
    const categoryMap: Record<string, string> = {
      'music': 'Music',
      'conferences': 'Conferences', 
      'workshops': 'Workshops',
      'networking': 'Networking',
      'art': 'Art & Culture',
      'virtual': 'Virtual'
    };
    return param && categoryMap[param] ? categoryMap[param] : 'All Events';
  }

  // Helper function to map category labels to EventCategory types
  function mapCategoryToEventType(category: string): EventCategory | null {
    const categoryMap: Record<string, EventCategory> = {
      'Music': 'Music',
      'Conferences': 'Conference',
      'Workshops': 'Workshop', 
      'Networking': 'Networking',
      'Art & Culture': 'Art & Culture',
      'Virtual': 'Virtual'
    };
    return categoryMap[category] || null;
  }

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Auto-rotate hero events
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % HERO_EVENTS.length);
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        const items = await listUpcomingEvents(20); // Get more events to filter

        if (cancelled) return;

        // Filter events by category if a category is selected
        const filteredItems = currentCategory === 'All Events' 
          ? items 
          : items.filter(event => {
              const eventCategoryType = mapCategoryToEventType(currentCategory);
              return eventCategoryType && event.category === eventCategoryType;
            });

        const mapped = filteredItems.slice(0, 8).map((e) => {
          const day = String(e.startAt.getDate()).padStart(2, "0");
          const month = e.startAt.toLocaleString(undefined, { month: "short" });
          return {
            id: e.id,
            date: `${day} ${month}`,
            price: "Free entry",
            title: e.title,
            location: e.location,
            rating: "New",
            bg: "bg-slate-900",
            imageUrl: e.banner?.url ?? null,
          };
        });
        setEvents(mapped);
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [currentCategory]); // Re-fetch when category changes

  const currentHero = HERO_EVENTS[currentHeroIndex];

  return (
    <>
      <Header activeCategory={currentCategory} />
      <main className="bg-white">
        {/* Hero */}
        <section className="px-6 py-8">
          <div className={`max-w-6xl mx-auto relative h-[450px] rounded-3xl ${currentHero.bgColor} overflow-hidden flex items-center transition-colors duration-700`}>
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
            <div className="relative z-10 p-10 md:p-16 max-w-2xl">
              <span className="inline-block bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wider animate-in fade-in slide-in-from-bottom-2 duration-500">
                {currentHero.badge}
              </span>
              <h1 className="text-5xl font-bold text-white mb-4 leading-tight animate-in fade-in slide-in-from-bottom-3 duration-700">
                {currentHero.title}
              </h1>
              <p className="text-white/90 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {currentHero.description}
              </p>
              <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-5 duration-700">
                <button className="bg-rose-500 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-rose-600 transition-colors">
                  Book Now
                </button>
                <button className="bg-white/20 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-white/30 transition-colors">
                  View Details
                </button>
              </div>
            </div>
            
            {/* Indicator dots */}
            <div className="absolute bottom-6 right-6 flex gap-2 z-20">
              {HERO_EVENTS.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentHeroIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentHeroIndex 
                      ? "w-8 bg-white" 
                      : "w-2 bg-white/40 hover:bg-white/60"
                  }`}
                  aria-label={`Go to event ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Events grid */}
        <section className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold">
              {currentCategory === 'All Events' 
                ? 'Upcoming in your area' 
                : `${currentCategory} events`}
            </h2>
            <button className="text-sm font-medium underline underline-offset-4 hover:text-gray-500">Show all</button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-100 rounded-2xl" />
              ))}
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {events.map(event => (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <EventCard
                    {...event}
                    bookmarked={bookmarked.has(event.id)}
                    onToggleBookmark={toggleBookmark}
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-gray-100 rounded-3xl">
              <p className="text-gray-400">
                {currentCategory === 'All Events' 
                  ? 'No upcoming events found. Check back later!' 
                  : `No ${currentCategory.toLowerCase()} events found. Try a different category!`}
              </p>
            </div>
          )}
        </section>

        {/* Host CTA */}
        <section className="max-w-6xl mx-auto px-6 py-12">
          <div className="bg-gray-50 rounded-3xl p-12 text-center">
            <h2 className="text-3xl font-bold mb-3">Host your own event</h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              Earn money and share your passion with others. List your workshop, concert, or gathering today.
            </p>
            <button className="bg-black text-white px-8 py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors">
              Get Started
            </button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
