import type { Opportunity } from '../domain/types';
import { seedSchemesPart1 } from './seedSchemesPart1';
import { seedSchemesPart2 } from './seedSchemesPart2';
import { seedScholarshipsAndJobs } from './seedScholarshipsAndJobs';

export const allSeedOpportunities: Opportunity[] = [
  ...seedSchemesPart1,
  ...seedSchemesPart2,
  ...seedScholarshipsAndJobs
];
