import Link from "next/link";
import { Globe, Linkedin, Twitter } from "lucide-react";

const LINKS = [
  { title: "Support", links: ["Help Center", "Safety information", "Cancellation options", "Report concern"] },
  { title: "Community", links: ["event-horizon.org", "Combating discrimination"] },
  { title: "Hosting", links: ["Host your event", "Resources for hosts", "Community forum"] },
  { title: "Company", links: ["Newsroom", "New features", "Careers", "Investors"] },
];

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 pt-12 pb-8">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {LINKS.map(({ title, links }) => (
            <div key={title}>
              <h4 className="font-semibold text-sm mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map(link => (
                  <li key={link}>
                    <Link href="#" className="text-sm text-gray-500 hover:text-black transition-colors">{link}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span>© 2026 Event Horizon, Inc.</span>
            <Link href="#" className="hover:text-black">Privacy</Link>
            <Link href="#" className="hover:text-black">Terms</Link>
            <Link href="#" className="hover:text-black">Sitemap</Link>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 text-sm font-medium">
              <button className="flex items-center gap-1.5 hover:text-gray-600">
                <Globe size={15} /> English (US)
              </button>
              <button className="hover:text-gray-600">$ USD</button>
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <Link href="#" className="hover:text-gray-400"><Linkedin size={18} /></Link>
              <Link href="#" className="hover:text-gray-400"><Twitter size={18} /></Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
