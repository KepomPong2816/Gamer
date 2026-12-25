package feature_test

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"go.laravel.com/webtest"

	"app/data"
	"app/tests"
)

func TestDashboardRendersWithSharedPropsAndAggregates(t *testing.T) {
	client := tests.New(t)

	res := client.Get("/").
		AssertOK().
		AssertProp("appName", "Gamer Progress").
		AssertProp("lastUpdated", data.LastUpdated).
		AssertProp("overview.totalGames", 5).
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("navGames", 5).
				Count("games", 5).
				CountBetween("recentActivities", 1, 20).
				Scope("overview", func(o *webtest.JSON) {
					o.Equals("totalGames", 5).
						Where("averageCompletion", func(v int) bool { return v > 0 && v <= 100 }).
						Where("totalMilestonesCompleted", func(v int) bool { return v > 0 }).
						Where("totalTrackedUnits", func(v int) bool { return v >= 44 })
				})
		})

	if !strings.Contains(res.Body, `"component":"Dashboard"`) && !strings.Contains(res.Body, `Dashboard`) {
		t.Fatalf("expected Dashboard Inertia component in response body")
	}
}

func TestAllFiveGamePagesRenderWithMatchingKind(t *testing.T) {
	client := tests.New(t)

	slugs := []string{"starsavior", "gf2", "endfield", "warthunder", "strinova"}
	for _, slug := range slugs {
		res := client.Get("/games/"+slug).
			AssertOK().
			AssertProp("appName", "Gamer Progress").
			AssertProp("lastUpdated", data.LastUpdated).
			AssertProp("game.summary.slug", slug).
			AssertProp("game.details.kind", slug).
			AssertInertiaMatches(func(props *webtest.JSON) {
				props.Count("navGames", 5)
			})

		if !strings.Contains(res.Body, "Games/Show") && !strings.Contains(res.Body, `Games\/Show`) {
			t.Fatalf("expected Games/Show Inertia component in response body for slug %q", slug)
		}
	}
}

func TestInvalidSlugAndFallbackReturnNotFoundErrorPage(t *testing.T) {
	client := tests.New(t)

	client.Get("/games/non-existent").
		AssertNotFound().
		AssertInertia("Error").
		AssertProp("error.status", 404).
		AssertProp("lastUpdated", data.LastUpdated)

	client.Get("/this-route-does-not-exist").
		AssertNotFound().
		AssertInertia("Error").
		AssertProp("error.status", 404)
}

func TestHealthCheckReturnsOK(t *testing.T) {
	client := tests.New(t)

	client.Get("/up").AssertOK()
}

func TestAPIEndpointsReturnCamelCaseJSON(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/games").
		AssertOK().
		AssertJSONCount("", 5)

	for _, slug := range []string{"starsavior", "gf2", "endfield", "warthunder", "strinova"} {
		client.GetJSON("/api/games/"+slug).
			AssertOK().
			AssertJSONPath("summary.slug", slug).
			AssertJSONPath("details.kind", slug)
	}

	client.GetJSON("/api/games/unknown").AssertNotFound()
}

func TestAllHardcodedAssetURLsExistAndAreServed(t *testing.T) {
	for _, g := range data.AllGames() {
		slug := g.Summary.Slug
		prefix := "/assets/games/" + slug + "/"

		var urls []string
		urls = append(urls,
			g.Summary.HeroImageURL,
			g.Summary.LogoURL,
			g.Summary.IconURL,
			g.HeroPosterURL,
		)
		if g.HeroVideoURL != nil {
			urls = append(urls, *g.HeroVideoURL)
		}

		for _, item := range g.Gallery {
			if item.Category != "youtube" {
				urls = append(urls, item.URL)
			}
			if item.PosterURL != nil {
				urls = append(urls, *item.PosterURL)
			}
		}

		switch d := g.Details.(type) {
		case data.StarSaviorData:
			urls = append(urls, d.ActiveEventBannerURL)
			for _, u := range d.Saviors {
				for _, img := range []string{u.ThumbnailURL, u.StandImageURL, u.BackImageURL} {
					if img != "" {
						urls = append(urls, img)
					}
				}
			}
			for _, a := range d.Arcanas {
				if a.ImageURL != nil && *a.ImageURL != "" {
					urls = append(urls, *a.ImageURL)
				}
			}
		case data.Gf2Data:
			for _, u := range d.Dolls {
				urls = append(urls, u.AvatarURL, u.PortraitURL)
				if u.PreviewVideoURL != nil {
					urls = append(urls, *u.PreviewVideoURL)
				}
			}
		case data.EndfieldData:
			for _, u := range d.Operators {
				urls = append(urls, u.AvatarURL, u.ArtworkURL)
			}
		case data.WarThunderData:
			for _, b := range d.Branches {
				urls = append(urls, b.NationFlagURL)
			}
			for _, v := range d.FeaturedVehicles {
				urls = append(urls, v.ImageURL)
			}
		case data.StrinovaData:
			for _, a := range d.Agents {
				urls = append(urls, a.AvatarURL, a.PortraitURL)
			}
		default:
			t.Fatalf("unexpected details type %T for slug %s", g.Details, slug)
		}

		for _, u := range urls {
			if !strings.HasPrefix(u, prefix) {
				t.Errorf("asset URL %q for game %q must start with %q", u, slug, prefix)
				continue
			}

			rel := strings.TrimPrefix(u, "/")
			diskPath := filepath.Join("..", "..", "public", filepath.FromSlash(rel))
			info, err := os.Stat(diskPath)
			if err != nil {
				t.Errorf("missing asset file for URL %q at %q: %v", u, diskPath, err)
				continue
			}
			if info.Size() == 0 {
				t.Errorf("asset file for URL %q is empty", u)
			}
		}
	}

	client := tests.New(t)
	for _, sampleURL := range []string{
		"/assets/games/starsavior/icons/favicon.ico",
		"/assets/games/gf2/exilium/images/logo-200.png",
		"/assets/games/endfield/icons/favicon.ico",
		"/assets/games/warthunder/images/favicon-32x32.png",
		"/assets/games/strinova/icons/2605541d-f8b6-42a1-a0bb-9fd25f808c2f.ico",
	} {
		client.Get(sampleURL).AssertOK()
	}
}
