export interface SeedReview {
  rating: number;
  comment: string;
}

/** A pool of review texts; the seed assigns them round-robin to freelancers and clients. */
export const reviewPool: SeedReview[] = [
  { rating: 5, comment: 'Delivered ahead of schedule and communicated clearly the whole way. Would hire again.' },
  { rating: 5, comment: 'Exceptional quality. Understood our requirements quickly and suggested smart improvements.' },
  { rating: 4, comment: 'Solid work and very responsive. A couple of small revisions, handled without fuss.' },
  { rating: 5, comment: 'Professional, reliable and easy to work with. Our team was impressed.' },
  { rating: 4, comment: 'Good result overall. Took a day longer than planned but the outcome was worth it.' },
  { rating: 5, comment: 'Truly an expert. Explained every decision and left great documentation.' },
  { rating: 3, comment: 'Decent work, though I needed to follow up a few times for updates.' },
  { rating: 5, comment: 'Fantastic attention to detail. This is the third project we have done together.' },
];
