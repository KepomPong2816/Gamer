package feature_test

import (
	"net/http"
	"strings"
	"testing"

	"go.laravel.com/httpclienttest"
	"go.laravel.com/laraveltest"
	"go.laravel.com/webtest"

	"app/tests"
)

func TestSteamDisabledMakesNoExternalRequests(t *testing.T) {
	client := tests.New(t)
	fake := httpclienttest.New(client)

	client.Get("/").
		AssertOK().
		AssertProp("steamSync.status", "disabled").
		AssertPropMissing("steamProfile").
		AssertProp("games.1.steamAppId", 3347400).
		AssertProp("games.1.hoursPlayed", 132)

	client.Get("/games/gf2").
		AssertOK().
		AssertProp("game.steam.appId", 3347400).
		AssertProp("game.steam.storeUrl", "https://store.steampowered.com/app/3347400/").
		AssertProp("game.steam.status", "disabled").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("game.steam", func(s *webtest.JSON) {
				s.Equals("appId", 3347400).
					Equals("status", "disabled").
					Count("achievements", 0).
					Count("screenshots", 0).
					Etc()
			})
		})

	fake.AssertNothingSent()
}

func TestSteamFullSyncEnrichesDashboardGameShowAndAPI(t *testing.T) {
	const secretKey = "test-secret-key"
	const steamID = "76561198000000000"

	client := tests.New(t, laraveltest.Env(map[string]string{
		"STEAM_API_KEY": secretKey,
		"STEAM_ID":      steamID,
	}))

	fake := httpclienttest.New(client).
		Respond("api.steampowered.com/IPlayerService/GetOwnedGames/*", httpclienttest.JSON(map[string]any{
			"response": map[string]any{
				"game_count": 5,
				"games": []map[string]any{
					{"appid": 3609080, "name": "StarSavior", "playtime_forever": 3000, "playtime_2weeks": 240, "rtime_last_played": 1765238400},
					{"appid": 3347400, "name": "GF2", "playtime_forever": 8040, "playtime_2weeks": 720, "rtime_last_played": 1765238400},
					{"appid": 4732690, "name": "Endfield", "playtime_forever": 5400, "playtime_2weeks": 180, "rtime_last_played": 1765152000},
					{"appid": 236390, "name": "War Thunder", "playtime_forever": 25800, "playtime_2weeks": 360, "rtime_last_played": 1765238400},
					{"appid": 1282270, "name": "Strinova", "playtime_forever": 10200, "playtime_2weeks": 420, "rtime_last_played": 1765238400},
				},
			},
		})).
		Respond("api.steampowered.com/ISteamUser/GetPlayerSummaries/*", httpclienttest.JSON(map[string]any{
			"response": map[string]any{
				"players": []map[string]any{
					{
						"steamid":       steamID,
						"personaname":   "CommanderZero",
						"profileurl":    "https://steamcommunity.com/profiles/" + steamID + "/",
						"avatarfull":    "https://avatars.steamstatic.com/test_full.jpg",
						"gameextrainfo": "Girls' Frontline 2: Exilium",
					},
				},
			},
		})).
		Respond("api.steampowered.com/ISteamUserStats/GetPlayerAchievements/*", httpclienttest.JSON(map[string]any{
			"playerstats": map[string]any{
				"steamID": steamID,
				"success": true,
				"achievements": []map[string]any{
					{"apiname": "ACH_FIRST_SORTIE", "achieved": 1, "unlocktime": 1760400000},
					{"apiname": "ACH_ELITE_SQUAD", "achieved": 0, "unlocktime": 0},
				},
			},
		})).
		Respond("api.steampowered.com/ISteamUserStats/GetSchemaForGame/*", httpclienttest.JSON(map[string]any{
			"game": map[string]any{
				"availableGameStats": map[string]any{
					"achievements": []map[string]any{
						{
							"name":        "ACH_FIRST_SORTIE",
							"displayName": "Elmo Awakens",
							"description": "Complete the prologue operation.",
							"icon":        "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/3347400/icon.jpg",
							"icongray":    "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/3347400/icongray.jpg",
						},
						{
							"name":        "ACH_ELITE_SQUAD",
							"displayName": "Neural Master",
							"description": "Unlock all Neural Helix keys.",
							"icon":        "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/3347400/icon2.jpg",
							"icongray":    "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/3347400/icongray2.jpg",
						},
					},
				},
			},
		})).
		Respond("steamcommunity.com/profiles/*/screenshots/*", httpclienttest.Text(`
			<div class="image_wall">
				<a class="profile_media_item" href="https://steamcommunity.com/sharedfiles/filedetails/?id=3399112200">
					<img src="https://images.steamusercontent.com/ugc/11111/AAAA/?imw=512&amp;imh=288" alt="Elmo Squad Sortie" />
					<div class="imgWallHoverDescription">Elmo Squad Sortie</div>
				</a>
				<a class="profile_media_item" href="https://steamcommunity.com/sharedfiles/filedetails/?id=3399112201" style="background-image: url('https://steamuserimages-a.akamaihd.net/ugc/22222/BBBB/?imw=512');" data-title="Valley IV Grid">
				</a>
			</div>
		`))

	dashRes := client.Get("/").
		AssertOK().
		AssertProp("steamSync.status", "synced").
		AssertProp("steamProfile.steamId", steamID).
		AssertProp("steamProfile.personaName", "CommanderZero").
		AssertProp("steamProfile.currentGame", "Girls' Frontline 2: Exilium").
		AssertProp("games.1.hoursPlayed", 134).
		AssertProp("games.1.recentHoursPlayed", 12).
		AssertProp("games.1.lastPlayed", "2025-12-09").
		AssertProp("games.1.achievementSummary.unlocked", 1).
		AssertProp("games.1.achievementSummary.total", 2).
		AssertProp("games.1.achievementSummary.percent", 50)

	if strings.Contains(dashRes.Body, secretKey) {
		t.Fatalf("STEAM_API_KEY leaked into Dashboard response")
	}

	// First detail request fetches only screenshots (owned games and achievements are already cached).
	detailRes := client.Get("/games/gf2").
		AssertOK().
		AssertProp("game.summary.hoursPlayed", 134).
		AssertProp("game.steam.appId", 3347400).
		AssertProp("game.steam.status", "synced").
		AssertProp("game.steam.totalHours", 134).
		AssertProp("game.steam.recentHours", 12).
		AssertProp("game.steam.lastPlayed", "2025-12-09").
		AssertProp("game.steam.achievementSummary.unlocked", 1).
		AssertProp("game.steam.achievements.0.apiName", "ACH_FIRST_SORTIE").
		AssertProp("game.steam.achievements.0.achieved", true).
		AssertProp("game.steam.achievements.0.unlockedAt", "2025-10-14").
		AssertProp("game.steam.achievements.1.achieved", false).
		AssertProp("game.steam.screenshots.0.id", "3399112200").
		AssertProp("game.steam.screenshots.0.imageUrl", "https://images.steamusercontent.com/ugc/11111/AAAA/").
		AssertProp("game.steam.screenshots.0.title", "Elmo Squad Sortie").
		AssertProp("game.steam.screenshots.1.id", "3399112201").
		AssertProp("game.steam.screenshots.1.imageUrl", "https://steamuserimages-a.akamaihd.net/ugc/22222/BBBB/")

	if strings.Contains(detailRes.Body, secretKey) {
		t.Fatalf("STEAM_API_KEY leaked into Games/Show response")
	}

	// 1 GetOwnedGames + 1 GetPlayerSummaries + 5 GetPlayerAchievements + 5 GetSchemaForGame + 1 screenshots = 13 requests.
	fake.AssertSentCount(13)

	// Second detail and API calls should be served entirely from memory cache.
	client.Get("/games/gf2").AssertOK()
	apiList := client.GetJSON("/api/games").AssertOK().AssertJSONPath("1.hoursPlayed", 134)
	apiDetail := client.GetJSON("/api/games/gf2").
		AssertOK().
		AssertJSONPath("steam.status", "synced").
		AssertJSONCount("steam.screenshots", 2)

	if strings.Contains(apiList.Body, secretKey) || strings.Contains(apiDetail.Body, secretKey) {
		t.Fatalf("STEAM_API_KEY leaked into /api/games response")
	}

	fake.AssertSentCount(13)
}

func TestSteamPartialSyncWhenGameHasNoAchievements(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"STEAM_API_KEY": "test-secret-key",
		"STEAM_ID":      "76561198000000000",
	}))

	httpclienttest.New(client).
		Respond("api.steampowered.com/IPlayerService/GetOwnedGames/*", httpclienttest.JSON(map[string]any{
			"response": map[string]any{
				"game_count": 1,
				"games": []map[string]any{
					{"appid": 4732690, "name": "Endfield", "playtime_forever": 5520, "playtime_2weeks": 300, "rtime_last_played": 1765238400},
				},
			},
		})).
		Respond("api.steampowered.com/ISteamUserStats/GetPlayerAchievements/*", httpclienttest.JSON(map[string]any{
			"playerstats": map[string]any{
				"error":   "Requested app has no stats",
				"success": false,
			},
		}).WithStatus(http.StatusBadRequest)).
		Respond("api.steampowered.com/ISteamUserStats/GetSchemaForGame/*", httpclienttest.JSON(map[string]any{
			"game": map[string]any{},
		})).
		Respond("steamcommunity.com/profiles/*/screenshots/*", httpclienttest.Text("<html><body>Private</body></html>"))

	client.Get("/games/endfield").
		AssertOK().
		AssertProp("game.summary.hoursPlayed", 92).
		AssertProp("game.summary.recentHoursPlayed", 5).
		AssertProp("game.steam.status", "partial").
		AssertProp("game.steam.totalHours", 92).
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("game.steam", func(s *webtest.JSON) {
				s.Equals("status", "partial").
					Count("achievements", 0).
					Count("screenshots", 0).
					Etc()
			})
		})
}

func TestSteamFallbackOnAPIErrorPreservesHardcodedData(t *testing.T) {
	const secretKey = "test-secret-key"

	client := tests.New(t, laraveltest.Env(map[string]string{
		"STEAM_API_KEY": secretKey,
		"STEAM_ID":      "76561198000000000",
	}))

	httpclienttest.New(client).
		Respond("api.steampowered.com/*", httpclienttest.Status(http.StatusInternalServerError)).
		Respond("steamcommunity.com/*", httpclienttest.FailedConnection())

	dashRes := client.Get("/").
		AssertOK().
		AssertProp("steamSync.status", "fallback").
		AssertPropMissing("steamProfile").
		AssertProp("games.3.hoursPlayed", 420)

	if strings.Contains(dashRes.Body, secretKey) {
		t.Fatalf("STEAM_API_KEY leaked into fallback Dashboard response")
	}

	detailRes := client.Get("/games/warthunder").
		AssertOK().
		AssertProp("game.summary.hoursPlayed", 420).
		AssertProp("game.steam.status", "fallback").
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("game.steam", func(s *webtest.JSON) {
				s.Equals("status", "fallback").
					Count("achievements", 0).
					Count("screenshots", 0).
					Etc()
			})
		})

	if strings.Contains(detailRes.Body, secretKey) {
		t.Fatalf("STEAM_API_KEY leaked into fallback Games/Show response")
	}
}
