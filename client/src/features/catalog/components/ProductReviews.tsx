import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { fetchProductReviews, type ProductReview } from "../api/reviews.api";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5 text-gold">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={14} strokeWidth={1.5} fill={i < Math.round(rating) ? "currentColor" : "none"} />
      ))}
    </div>
  );
}

export function ProductReviews({ slug, ratingsAverage, ratingsCount }: { slug: string; ratingsAverage: number; ratingsCount: number }) {
  const [reviews, setReviews] = useState<ProductReview[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProductReviews(slug).then((res) => {
      if (!cancelled) setReviews(res.items);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <Reveal as="section" className="mt-24">
      <div className="flex items-center gap-4">
        <h2 className="font-display text-heading-1 text-ink">Reviews</h2>
        {ratingsCount > 0 && (
          <div className="flex items-center gap-2">
            <Stars rating={ratingsAverage} />
            <span className="text-body-sm text-ink-muted">
              {ratingsAverage.toFixed(1)} ({ratingsCount})
            </span>
          </div>
        )}
      </div>

      <div className="mt-8 max-w-2xl space-y-6">
        {reviews === null && <p className="text-body-sm text-ink-muted">Loading…</p>}
        {reviews?.map((review) => (
          <div key={review._id} className="border-b border-border pb-6">
            <div className="flex items-center justify-between">
              <Stars rating={review.rating} />
              <span className="text-body-sm text-ink-faint">{new Date(review.createdAt).toLocaleDateString()}</span>
            </div>
            {review.title && <p className="mt-2 text-body text-ink">{review.title}</p>}
            <p className="mt-1 text-body-sm text-ink-muted">{review.comment}</p>
            {review.user && (
              <p className="mt-2 text-body-sm text-ink-faint">
                {review.user.firstName} {review.user.lastName}
              </p>
            )}
          </div>
        ))}
        {reviews && reviews.length === 0 && (
          <p className="text-body-sm text-ink-muted">No reviews yet for this piece.</p>
        )}
      </div>
    </Reveal>
  );
}
