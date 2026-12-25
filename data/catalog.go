package data

import (
	"math"
	"sort"

	"go.laravel.com/inertia"
)

// LastUpdated marks the latest hardcoded progression snapshot date (YYYY-MM-DD).
const LastUpdated = "2026-12-07"

// AllGames returns every tracked game in canonical display order.
func AllGames() []GameDetail {
	return []GameDetail{
		starSaviorGame(),
		gf2Game(),
		endfieldGame(),
		warThunderGame(),
		strinovaGame(),
	}
}

// AllSummaries returns the GameSummary slice for all tracked games.
func AllSummaries() []GameSummary {
	games := AllGames()
	summaries := make([]GameSummary, len(games))
	for i, g := range games {
		summaries[i] = g.Summary
	}
	return summaries
}

// FindBySlug looks up a game by its URL slug.
func FindBySlug(slug string) (GameDetail, bool) {
	for _, g := range AllGames() {
		if g.Summary.Slug == slug {
			return g, true
		}
	}
	return GameDetail{}, false
}

// NavGames builds the compact navigation list shared across all Inertia responses.
func NavGames() []NavGameItem {
	games := AllGames()
	items := make([]NavGameItem, len(games))
	for i, g := range games {
		items[i] = NavGameItem{
			Slug:              g.Summary.Slug,
			Name:              g.Summary.Name,
			ShortName:         g.Summary.ShortName,
			IconURL:           g.Summary.IconURL,
			AccentColor:       g.Summary.Theme.PrimaryHex,
			CompletionPercent: g.Summary.CompletionPercent,
		}
	}
	return items
}

// RecentActivities returns hardcoded cross-game progress milestones sorted newest first.
func RecentActivities() []ActivityLog {
	activities := []ActivityLog{
		{
			ID:       "act-1",
			GameSlug: "warthunder",
			GameName: "War Thunder",
			Title:    "F-35A Spaded Milestone",
			Detail:   "Menyelesaikan seluruh modifikasi rank atas untuk jet F-35A Lightning II.",
			Date:     "2026-12-06",
			Tag:      "Spaded",
		},
		{
			ID:       "act-2",
			GameSlug: "gf2",
			GameName: "Girls' Frontline 2: Exilium",
			Title:    "Faelynn Neural Helix 6/6",
			Detail:   "Membuka seluruh node Neural Helix untuk Faelynn pada skuad Elmo Vanguard.",
			Date:     "2026-12-05",
			Tag:      "Upgrade",
		},
		{
			ID:       "act-3",
			GameSlug: "starsavior",
			GameName: "StarSavior",
			Title:    "Arcana Trial Tier III Progress",
			Detail:   "Mencapai 8/12 clear pada Arcana Trial dan naik ke Savior Rank 42.",
			Date:     "2026-12-05",
			Tag:      "Clear",
		},
		{
			ID:       "act-4",
			GameSlug: "endfield",
			GameName: "Arknights: Endfield",
			Title:    "Core Squad E2 Promotion",
			Detail:   "Perlica, Chen Qianyu, Ember, dan Laevatain resmi mencapai Elite 2 Lv.80.",
			Date:     "2026-12-04",
			Tag:      "Promotion",
		},
		{
			ID:       "act-5",
			GameSlug: "gf2",
			GameName: "Girls' Frontline 2: Exilium",
			Title:    "Weekly Boss Tier 7 Cleared",
			Detail:   "Menuntaskan Weekly Boss Tier 7 bersama Koleda dan Mityl tanpa korban.",
			Date:     "2026-12-03",
			Tag:      "Boss",
		},
		{
			ID:       "act-6",
			GameSlug: "endfield",
			GameName: "Arknights: Endfield",
			Title:    "AIC Factory Grid Tier 4",
			Detail:   "Kapasitas daya otomatis Talos-II stabil di 1,480 MW / 1,600 MW.",
			Date:     "2026-12-01",
			Tag:      "Base",
		},
		{
			ID:       "act-7",
			GameSlug: "strinova",
			GameName: "Strinova",
			Title:    "Electron III Ranked Promotion",
			Detail:   "Mencapai tier Electron III di mode Demolition bersama main roster P.U.S.",
			Date:     "2026-12-07",
			Tag:      "Ranked",
		},
		{
			ID:       "act-8",
			GameSlug: "strinova",
			GameName: "Strinova",
			Title:    "Full 24/24 Agent Roster Unlocked",
			Detail:   "Seluruh 24 agen lintas faksi P.U.S, The Scissors, dan Urbino berhasil dibuka.",
			Date:     "2026-12-05",
			Tag:      "Roster",
		},
	}

	sort.SliceStable(activities, func(i, j int) bool {
		return activities[i].Date > activities[j].Date
	})

	return activities
}

// DashboardProps computes aggregate metrics and returns the Inertia props map for Dashboard.
func DashboardProps() inertia.Props {
	return DashboardPropsWithSteam(AllSummaries(), nil, nil)
}

// DashboardPropsWithSteam builds Dashboard Inertia props using enriched game summaries and optional Steam sync metadata.
func DashboardPropsWithSteam(summaries []GameSummary, profile *SteamProfile, sync *SteamSyncMeta) inertia.Props {
	games := AllGames()

	totalCompletion := 0
	totalMilestones := 0
	totalUnits := 0

	for _, g := range games {
		totalCompletion += g.Summary.CompletionPercent

		for _, m := range g.Milestones {
			if m.Completed {
				totalMilestones++
			}
		}

		totalUnits += countTrackedUnits(g.Details)
	}

	avgCompletion := 0
	if len(games) > 0 {
		avgCompletion = int(math.Round(float64(totalCompletion) / float64(len(games))))
	}

	overview := DashboardOverview{
		TotalGames:               len(games),
		AverageCompletion:        avgCompletion,
		TotalMilestonesCompleted: totalMilestones,
		TotalTrackedUnits:        totalUnits,
	}

	props := inertia.Props{
		"overview":         overview,
		"games":            summaries,
		"recentActivities": RecentActivities(),
	}
	if profile != nil {
		props["steamProfile"] = profile
	}
	if sync != nil {
		props["steamSync"] = sync
	}

	return props
}

func countTrackedUnits(details any) int {
	switch d := details.(type) {
	case StarSaviorData:
		return len(d.Saviors) + len(d.Arcanas)
	case Gf2Data:
		return len(d.Dolls)
	case EndfieldData:
		return len(d.Operators)
	case WarThunderData:
		return len(d.FeaturedVehicles)
	case StrinovaData:
		return len(d.Agents)
	default:
		return 0
	}
}
