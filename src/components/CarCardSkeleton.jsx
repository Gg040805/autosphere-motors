import "./CarCard.css";
import "./CarCardSkeleton.css";

// Placeholder shown in the car grid while listings are being fetched, so the
// layout doesn't jump and the page feels responsive instead of showing a
// blank area or a lone "Loading…" line.
export default function CarCardSkeleton() {
  return (
    <div className="car-card car-card-skeleton" aria-hidden="true">
      <div className="car-card__image skeleton" />
      <div className="car-card__body">
        <div className="skeleton skeleton-line skeleton-line--title" />
        <div className="skeleton skeleton-line skeleton-line--meta" />
        <div className="skeleton skeleton-line skeleton-line--meta" />
      </div>
    </div>
  );
}
