export interface CaseStudy {
  id: string;
  productSlug: string;
  title: string;
  publishedDate: string;
  summary: string;
  outcomes: string[];
  href?: string;
}

/**
 * Verified case studies only.
 * Intentionally empty during pre-incorporation until real, verified engagements exist.
 */
export const caseStudies: CaseStudy[] = [];

export function getCaseStudiesForProduct(productSlug: string): CaseStudy[] {
  return caseStudies.filter((entry) => entry.productSlug === productSlug);
}
