package com.example.data.seed

import com.example.domain.model.Opportunity

object SeedCatalog {
    /**
     * 33 realistic Indian central/state schemes, scholarships, private/CSR grants, and jobs.
     * All entries carry `needsVerification = true` so users/editors verify current circulars on official portals.
     */
    val allSeedOpportunities: List<Opportunity> by lazy {
        SeedSchemesPart1.items + SeedSchemesPart2.items + SeedScholarshipsAndJobs.items
    }
}
