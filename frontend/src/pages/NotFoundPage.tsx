import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function NotFoundPage() {
  return (
    <>
      <SEOHead title="Page Not Found (404) | Novus Driving School" noIndex />
      <section className="min-h-[65vh] flex items-center justify-center bg-[#F7F8FA] px-4 py-20">
        <div className="max-w-lg text-center space-y-5 bg-white border border-slate-200 rounded-3xl p-10 shadow-sm">
          <div className="text-6xl font-extrabold text-[#BB0F0D]">404</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#020A2E]">Looks Like a Wrong Turn</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The page you were looking for could not be found. Use the links below to explore driving lessons or check our 20 km coverage around Harrogate &amp; Knaresborough.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/" className="px-5 py-3 rounded-xl bg-[#020A2E] text-white text-sm font-bold">
              Back to Homepage
            </Link>
            <Link to="/driving-lessons" className="px-5 py-3 rounded-xl bg-[#BB0F0D] text-white text-sm font-bold">
              Driving Lessons
            </Link>
            <Link to="/areas-we-cover" className="px-5 py-3 rounded-xl border border-slate-300 text-[#020A2E] text-sm font-bold">
              Areas We Cover
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
