import React, { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import LuxuryDivider from '../common/LuxuryDivider';
import { fetchTestimonials } from '../../services/api';
import { useInViewTrigger } from '../../hooks/useInViewTrigger';

const DEMO_TESTIMONIALS = [
  {
    id: 'demo-review-1',
    name: 'Aadhya Kulkarni',
    role: 'Demo homebuyer',
    location: 'Pune',
    propertyCategory: 'Apartment search',
    projectName: 'Sample apartment shortlist',
    rating: 5,
    quote:
      'The team helped me compare neighbourhoods and shortlist options that fit my budget. The clear explanations made the process easy to follow.',
    isDemo: true,
  },
  {
    id: 'demo-review-2',
    name: 'Rohan Iyer',
    role: 'Demo first-time buyer',
    location: 'Chennai',
    propertyCategory: 'Home search',
    projectName: 'Sample residential options',
    rating: 5,
    quote:
      'I appreciated having the important details organized in one place. It made comparing properties and planning my next steps much simpler.',
    isDemo: true,
  },
  {
    id: 'demo-review-3',
    name: 'Meera Nair',
    role: 'Demo land buyer',
    location: 'Bengaluru',
    propertyCategory: 'Plot consultation',
    projectName: 'Sample plotted development',
    rating: 5,
    quote:
      'The overview of location, approvals, and available plot sizes was helpful. I could review the information at my own pace before making a decision.',
    isDemo: true,
  },
  {
    id: 'demo-review-4',
    name: 'Arjun Mehta',
    role: 'Demo business owner',
    location: 'Mumbai',
    propertyCategory: 'Commercial property search',
    projectName: 'Sample office shortlist',
    rating: 5,
    quote:
      'The options were presented clearly, with practical details about the spaces and their locations. It gave me a useful starting point for my search.',
    isDemo: true,
  },
];

function TestimonialAvatar({ name, image }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials =
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'PS';

  if (!image || imageFailed) {
    return (
      <div
        role="img"
        aria-label={`${name} profile image placeholder`}
        className="w-14 h-14 rounded-full border-2 border-[#C6A15B] bg-[#102B50] text-white flex items-center justify-center font-bold"
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={name}
      onError={() => setImageFailed(true)}
      className="w-14 h-14 rounded-full object-cover border-2 border-[#C6A15B]"
    />
  );
}

export const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { ref: sectionRef, hasEntered } = useInViewTrigger('250px 0px');

  useEffect(() => {
    if (!hasEntered) return undefined;

    const controller = new AbortController();
    fetchTestimonials({ status: true, limit: 20 }, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) {
          const items = (res?.items || []).map((item) => ({
            ...item,
            propertyCategory: item.property_category,
            projectName: item.project_name,
            date: item.display_date || '',
            isDemo: false,
          }));
          setTestimonials(
            items.length > 1 ? items : [...items, ...DEMO_TESTIMONIALS],
          );
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err?.message || 'Unable to load testimonials.');
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [hasEntered]);

  // 6-second auto-slide interval
  useEffect(() => {
    if (testimonials.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [testimonials.length]);

  if (loading) {
    return (
      <section ref={sectionRef} className="py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
        </div>
      </section>
    );
  }

  if (error || !testimonials.length) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const current = testimonials[currentIndex];

  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Demo Site · Sample Reviews
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
            WHAT OUR CUSTOMERS SAY
          </h2>
          <LuxuryDivider />
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Entries marked as demo samples are fictional and do not represent real customer experiences.
          </p>
        </div>

        {/* Testimonial Active Card */}
        <div className="relative">
          <div className="bg-white rounded-2xl p-8 md:p-10 border border-slate-200/90 shadow-lg relative overflow-hidden">
            {/* Subtle Watermark Quote */}
            <Quote className="absolute -right-4 -bottom-4 w-32 h-32 text-slate-100 pointer-events-none select-none opacity-60" />

            {/* Star Rating */}
            <div className="flex items-center gap-1.5 mb-5">
              {Array.from({ length: current.rating || 5 }).map((_, i) => (
                <Star key={i} className="w-5 h-5 text-[#C6A15B] fill-current" />
              ))}
              <span className="ml-2 text-xs font-bold text-slate-400">
                {current.isDemo ? 'Sample Review · Demo Content' : 'Customer Review'}
              </span>
            </div>

            {/* Review Quote */}
            <blockquote className="text-base md:text-lg text-slate-700 italic leading-relaxed mb-6 font-heading">
              "{current.quote}"
            </blockquote>

            {/* Author Info */}
            <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
              <TestimonialAvatar
                key={current.id}
                name={current.name}
                image={current.image}
              />
              <div>
                <div className="font-bold text-[#102B50] text-base">{current.name}</div>
                <div className="text-xs text-slate-500">{current.role}</div>
                {current.isDemo ? (
                  <div className="text-xs text-[#174A85] font-semibold mt-0.5">
                    Demo profile · {current.location}
                  </div>
                ) : (
                  <div className="text-xs text-[#174A85] font-semibold mt-0.5">
                    Acquired {current.propertyCategory} at{' '}
                    <span className="text-[#C6A15B]">{current.projectName}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Controls: Dots & Navigation Arrows */}
          <div className="flex items-center justify-between mt-8">
            {/* Dots */}
            <div className="flex items-center gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex ? 'w-8 bg-[#C6A15B]' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            {/* Arrows */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Review"
                className="w-10 h-10 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors shadow-sm cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Review"
                className="w-10 h-10 rounded-full border border-[#102B50] bg-[#102B50] hover:bg-[#174A85] text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 text-[#C6A15B]" />
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <span className="text-[11px] text-slate-400 italic">
            Demo samples are fictional; publish genuine customer testimonials only with permission.
          </span>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
