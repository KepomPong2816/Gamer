package data

import "fmt"

func starSaviorGame() GameDetail {
	saviors, arcanas, excelMeta, loaded := LoadStarSaviorExcel(StarSaviorExcelPath)
	if !loaded {
		saviors = defaultStarSaviorUnits()
		arcanas = []StarSaviorArcana{}
	}

	return GameDetail{
		Summary: GameSummary{
			Slug:              "starsavior",
			Name:              "StarSavior",
			ShortName:         "StarSavior",
			Genre:             "Turn-Based RPG",
			Platform:          "PC / Mobile",
			Status:            "Story Catch-Up",
			AccountRankLabel:  "Savior Rank 42",
			CompletionPercent: 64,
			CurrentObjective:  "Menyelesaikan Arcana Trial & Journey Chapter 04",
			LastPlayed:        "2026-12-05",
			HoursPlayed:       intPtr(48),
			SteamAppID:        intPtr(3609080),
			HeroImageURL:      "/assets/games/starsavior/images/main-bg-fhd-KIhOYmf8.avif",
			LogoURL:           "/assets/games/starsavior/images/main-logo-en-BoKuiTCl.avif",
			IconURL:           "/assets/games/starsavior/icons/favicon.ico",
			Theme: GameTheme{
				PrimaryHex:       "#38BDF8",
				SecondaryHex:     "#FACC15",
				BadgeBgClass:     "bg-sky-500/15 text-sky-300 border-sky-500/30",
				HeroOverlayClass: "from-slate-950 via-slate-950/75 to-sky-950/30",
			},
			HighlightStats: []HighlightStat{
				{Label: "Saviors", Value: fmt.Sprintf("%d Owned", len(saviors))},
				{Label: "Arcana", Value: fmt.Sprintf("%d Owned", len(arcanas))},
			},
		},
		Description:   "Progres perjalanan astral di StarSavior: daftar Characters (stats, skill, stellar archive, gear) dan koleksi Arcana yang disinkronkan dari file Excel lokal.",
		HeroPosterURL: "/assets/games/starsavior/images/main-bg-fhd-KIhOYmf8.avif",
		Milestones: []Milestone{
			{
				ID:           "ss-m1",
				Title:        "Journey Chapters 01–03 Cleared",
				Category:     "Story",
				Completed:    true,
				ProgressText: "3 / 3 Chapters",
				CompletedAt:  strPtr("2026-11-18"),
			},
			{
				ID:           "ss-m2",
				Title:        "Journey Chapter 04: Astral Convergence",
				Category:     "Story",
				Completed:    false,
				ProgressText: "Stage 4-8 / 4-12",
			},
			{
				ID:           "ss-m3",
				Title:        "Core 5-Savior Formation Unlocked",
				Category:     "Roster",
				Completed:    true,
				ProgressText: "5 / 5 Saviors",
				CompletedAt:  strPtr("2026-11-29"),
			},
			{
				ID:           "ss-m4",
				Title:        "Arcana Trial Tier III",
				Category:     "Endgame",
				Completed:    false,
				ProgressText: "8 / 12 Trials",
			},
		},
		Gallery: []MediaAsset{
			{
				ID:       "ss-g1",
				Title:    "Journey Chapter 01 — Awakening",
				Category: "image",
				URL:      "/assets/games/starsavior/images/journey_01-BAXWFnST.avif",
				Caption:  strPtr("Ilustrasi chapter pembuka Journey 01."),
			},
			{
				ID:       "ss-g2",
				Title:    "Journey Chapter 02 — Stellar Rift",
				Category: "image",
				URL:      "/assets/games/starsavior/images/journey_02-CenNz8zj.avif",
				Caption:  strPtr("Ilustrasi progres Journey 02."),
			},
			{
				ID:       "ss-g3",
				Title:    "Journey Chapter 03 — Covenant Spire",
				Category: "image",
				URL:      "/assets/games/starsavior/images/journey_03-CmaFcfkh.avif",
				Caption:  strPtr("Ilustrasi progres Journey 03."),
			},
			{
				ID:       "ss-g4",
				Title:    "Journey Chapter 04 — Astral Convergence",
				Category: "image",
				URL:      "/assets/games/starsavior/images/journey_04-D1lQPjIt.avif",
				Caption:  strPtr("Target chapter aktif saat ini."),
			},
			{
				ID:       "ss-g5",
				Title:    "Starlight Covenant Event Key Visual",
				Category: "image",
				URL:      "/assets/games/starsavior/images/event-019d053e-9585-70cf-b213-98ad6590993a.png",
				Caption:  strPtr("Banner event musiman aktif."),
			},
			{
				ID:       "ss-g6",
				Title:    "StarSavior Title Artwork",
				Category: "image",
				URL:      "/assets/games/starsavior/images/hero-main-text-en-DXXOnE6b.avif",
				Caption:  strPtr("Key visual judul resmi StarSavior EN."),
			},
		},
		Details: StarSaviorData{
			Kind:                 "starsavior",
			JourneyChapter:       "Journey Chapter 04 — Astral Convergence",
			ArcanaProgress:       "Arcana Trial Tier III (8/12)",
			ActiveEventName:      "Starlight Covenant Limited Event",
			ActiveEventBannerURL: "/assets/games/starsavior/images/event-019d053e-9585-70cf-b213-98ad6590993a.png",
			Saviors:              saviors,
			Arcanas:              arcanas,
			ExcelSource:          excelMeta,
		},
	}
}

func defaultStarSaviorUnits() []StarSaviorUnit {
	return []StarSaviorUnit{
		{
			ID:            "savior-1",
			Name:          "Aurelia",
			Role:          "Vanguard",
			Rarity:        "SSR",
			Level:         60,
			MaxLevel:      60,
			BondLevel:     10,
			BuildStatus:   "Maxed",
			ThumbnailURL:  "/assets/games/starsavior/images/image-019a5d5e-65ab-778d-b393-31ad367d098c.webp",
			StandImageURL: "/assets/games/starsavior/images/image-019a5d5e-f845-73d2-a37d-bbb353ab27bb.webp",
			BackImageURL:  "/assets/games/starsavior/images/image-019a5d5e-ebec-75da-b042-5ccb0e549406.webp",
		},
		{
			ID:            "savior-2",
			Name:          "Seraphina",
			Role:          "Astral Caster",
			Rarity:        "SSR",
			Level:         60,
			MaxLevel:      60,
			BondLevel:     9,
			BuildStatus:   "Maxed",
			ThumbnailURL:  "/assets/games/starsavior/images/image-019a5d5e-6083-773a-bb3c-c109cd97f492.webp",
			StandImageURL: "/assets/games/starsavior/images/image-019a5d5f-78f3-756b-8e50-32052198a807.webp",
			BackImageURL:  "/assets/games/starsavior/images/image-019a5d5f-6ba1-70ee-8517-488bb9f0e0db.webp",
		},
		{
			ID:            "savior-3",
			Name:          "Vespera",
			Role:          "Support",
			Rarity:        "SSR",
			Level:         55,
			MaxLevel:      60,
			BondLevel:     8,
			BuildStatus:   "In Progress",
			ThumbnailURL:  "/assets/games/starsavior/images/image-019a5d5e-5974-737a-889a-ec04badf92a5.webp",
			StandImageURL: "/assets/games/starsavior/images/image-019a5d60-28bb-7521-ab01-6dd3ab3bcfae.webp",
			BackImageURL:  "/assets/games/starsavior/images/image-019a5d60-154a-7758-978c-7ca59369142b.webp",
		},
		{
			ID:            "savior-4",
			Name:          "Lyra",
			Role:          "Striker",
			Rarity:        "SR",
			Level:         52,
			MaxLevel:      60,
			BondLevel:     7,
			BuildStatus:   "In Progress",
			ThumbnailURL:  "/assets/games/starsavior/images/image-019a5d5e-5517-734e-a906-8e1f893c59be.webp",
			StandImageURL: "/assets/games/starsavior/images/image-019a5d60-a50c-751f-8322-4be459a19e45.webp",
			BackImageURL:  "/assets/games/starsavior/images/image-019a5d60-b619-7698-86a9-776b8ba3a168.webp",
		},
		{
			ID:            "savior-5",
			Name:          "Noctis",
			Role:          "Breaker",
			Rarity:        "SSR",
			Level:         45,
			MaxLevel:      60,
			BondLevel:     5,
			BuildStatus:   "Planned",
			ThumbnailURL:  "/assets/games/starsavior/images/image-019a5d5e-5022-72ff-ae4e-fda4032a9584.webp",
			StandImageURL: "/assets/games/starsavior/images/image-019a5d61-4160-71b6-8411-14cbd9330e0b.webp",
			BackImageURL:  "/assets/games/starsavior/images/image-019a5d61-3482-7139-a577-0b7369cf5a50.webp",
		},
	}
}
