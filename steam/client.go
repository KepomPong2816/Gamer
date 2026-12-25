package steam

import (
	"context"
	"errors"
	"fmt"
	"math"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/cache"
	"go.laravel.com/httpclient"
	"go.laravel.com/task"

	"app/data"
)

// Client fetches and caches read-only progression data from the Steam Web API and Community pages.
type Client struct {
	apiKey    string
	steamID   string
	cacheTTL  time.Duration
	api       *httpclient.Client
	community *httpclient.Client
}

// NewClient constructs a Steam enricher configured with timeouts and cache TTL defaults.
func NewClient(apiKey, steamID string, cacheTTL, timeout time.Duration) *Client {
	if cacheTTL <= 0 {
		cacheTTL = 15 * time.Minute
	}
	if timeout <= 0 {
		timeout = 5 * time.Second
	}

	return &Client{
		apiKey:    strings.TrimSpace(apiKey),
		steamID:   strings.TrimSpace(steamID),
		cacheTTL:  cacheTTL,
		api:       httpclient.BaseURL("https://api.steampowered.com").Timeout(timeout).AcceptJSON(),
		community: httpclient.BaseURL("https://steamcommunity.com").Timeout(timeout),
	}
}

// Enabled reports whether both STEAM_API_KEY and STEAM_ID are configured.
func (c *Client) Enabled() bool {
	return c != nil && c.apiKey != "" && c.steamID != ""
}

// StoreURL returns the canonical Steam Store URL for a given AppID.
func StoreURL(appID int) string {
	return fmt.Sprintf("https://store.steampowered.com/app/%d/", appID)
}

// EnrichSummaries enriches all game summaries with live Steam playtime, achievement counts, and player profile.
func (c *Client) EnrichSummaries(ctx context.Context, summaries []data.GameSummary) ([]data.GameSummary, *data.SteamProfile, data.SteamSyncMeta) {
	out := make([]data.GameSummary, len(summaries))
	copy(out, summaries)

	if !c.Enabled() {
		msg := "Steam sync is disabled (STEAM_API_KEY or STEAM_ID is not configured)."
		return out, nil, data.SteamSyncMeta{
			Status:  "disabled",
			Message: &msg,
		}
	}

	var (
		owned      map[int]ownedGameInfo
		ownedErr   error
		profile    *data.SteamProfile
		profileErr error
		achBundles = make([]achievementBundle, len(out))
		achErrs    = make([]error, len(out))
	)

	fns := []func(context.Context) error{
		func(ctx context.Context) error {
			owned, ownedErr = c.fetchOwnedGames(ctx)
			return nil
		},
		func(ctx context.Context) error {
			profile, profileErr = c.fetchPlayerSummary(ctx)
			return nil
		},
	}

	for i := range out {
		idx := i
		if out[idx].SteamAppID == nil {
			continue
		}
		appID := *out[idx].SteamAppID
		fns = append(fns, func(ctx context.Context) error {
			achBundles[idx], achErrs[idx] = c.fetchAchievements(ctx, appID)
			return nil
		})
	}

	_ = task.Run(ctx, fns...)

	var (
		anyAchOK   bool
		anyAchErr  bool
		anyNoStats bool
	)

	for i := range out {
		if out[i].SteamAppID == nil {
			continue
		}
		appID := *out[i].SteamAppID

		if ownedErr == nil {
			if info, ok := owned[appID]; ok {
				applyOwnedGameToSummary(&out[i], info)
			}
		}

		if achErrs[i] != nil {
			anyAchErr = true
		} else {
			anyAchOK = true
			if achBundles[i].NoStats {
				anyNoStats = true
			}
			if achBundles[i].Summary != nil && achBundles[i].Summary.Total > 0 {
				out[i].AchievementSummary = achBundles[i].Summary
			}
		}
	}

	nowStr := time.Now().UTC().Format("2006-01-02 15:04")

	if ownedErr != nil && profileErr != nil && !anyAchOK {
		msg := "Unable to reach Steam API; displaying hardcoded progress."
		return out, nil, data.SteamSyncMeta{
			Status:  "fallback",
			Message: &msg,
		}
	}

	if ownedErr != nil || profileErr != nil || anyAchErr || anyNoStats {
		msg := "Synced with partial Steam data; some endpoints or game stats were unavailable."
		return out, profile, data.SteamSyncMeta{
			Status:   "partial",
			SyncedAt: &nowStr,
			Message:  &msg,
		}
	}

	return out, profile, data.SteamSyncMeta{
		Status:   "synced",
		SyncedAt: &nowStr,
	}
}

// EnrichGameDetail enriches a single GameDetail with live Steam playtime, achievements, and screenshots.
func (c *Client) EnrichGameDetail(ctx context.Context, detail data.GameDetail) data.GameDetail {
	if detail.Summary.SteamAppID == nil {
		return detail
	}

	appID := *detail.Summary.SteamAppID
	steamData := &data.SteamGameData{
		AppID:        appID,
		StoreURL:     StoreURL(appID),
		Status:       "disabled",
		Achievements: []data.SteamAchievement{},
		Screenshots:  []data.SteamScreenshot{},
	}

	if !c.Enabled() {
		detail.Steam = steamData
		return detail
	}

	var (
		owned       map[int]ownedGameInfo
		ownedErr    error
		ach         achievementBundle
		achErr      error
		screenshots []data.SteamScreenshot
		ssErr       error
	)

	_ = task.Run(ctx,
		func(ctx context.Context) error {
			owned, ownedErr = c.fetchOwnedGames(ctx)
			return nil
		},
		func(ctx context.Context) error {
			ach, achErr = c.fetchAchievements(ctx, appID)
			return nil
		},
		func(ctx context.Context) error {
			screenshots, ssErr = c.fetchScreenshots(ctx, appID)
			return nil
		},
	)

	if ownedErr == nil {
		if info, ok := owned[appID]; ok {
			applyOwnedGameToSummary(&detail.Summary, info)

			if info.PlaytimeForever > 0 {
				hours := minutesToRoundedHours(info.PlaytimeForever)
				steamData.TotalHours = &hours
			}
			if info.Playtime2Weeks > 0 {
				recent := minutesToRoundedHours(info.Playtime2Weeks)
				steamData.RecentHours = &recent
			}
			if info.RtimeLastPlayed > 0 {
				lastPlayed := formatUnixDate(info.RtimeLastPlayed)
				steamData.LastPlayed = &lastPlayed
			}
		}
	}

	if achErr == nil {
		if ach.Achievements != nil {
			steamData.Achievements = ach.Achievements
		}
		if ach.Summary != nil && ach.Summary.Total > 0 {
			steamData.AchievementSummary = ach.Summary
			detail.Summary.AchievementSummary = ach.Summary
		}
	}

	if ssErr == nil && screenshots != nil {
		steamData.Screenshots = screenshots
	}

	nowStr := time.Now().UTC().Format("2006-01-02 15:04")

	switch {
	case ownedErr != nil && achErr != nil:
		steamData.Status = "fallback"
	case ownedErr != nil || achErr != nil || ach.NoStats || ssErr != nil:
		steamData.Status = "partial"
		steamData.SyncedAt = &nowStr
	default:
		steamData.Status = "synced"
		steamData.SyncedAt = &nowStr
	}

	detail.Steam = steamData
	return detail
}

func (c *Client) fetchOwnedGames(ctx context.Context) (map[int]ownedGameInfo, error) {
	key := fmt.Sprintf("steam:%s:owned_games", c.steamID)

	return cache.Remember(ctx, key, c.cacheTTL, func(ctx context.Context) (map[int]ownedGameInfo, error) {
		res, err := c.api.Query(url.Values{
			"key":                       {c.apiKey},
			"steamid":                   {c.steamID},
			"include_appinfo":           {"1"},
			"include_played_free_games": {"1"},
			"format":                    {"json"},
		}).Get(ctx, "/IPlayerService/GetOwnedGames/v1/")
		if err != nil {
			return nil, err
		}
		if !res.Successful() {
			return nil, fmt.Errorf("steam owned games returned status %d", res.Status)
		}

		payload, err := res.JSON[ownedGamesResponse]()
		if err != nil {
			return nil, err
		}

		games := make(map[int]ownedGameInfo, len(payload.Response.Games))
		for _, g := range payload.Response.Games {
			games[g.AppID] = ownedGameInfo{
				AppID:           g.AppID,
				PlaytimeForever: g.PlaytimeForever,
				Playtime2Weeks:  g.Playtime2Weeks,
				RtimeLastPlayed: g.RtimeLastPlayed,
			}
		}

		return games, nil
	})
}

func (c *Client) fetchPlayerSummary(ctx context.Context) (*data.SteamProfile, error) {
	key := fmt.Sprintf("steam:%s:profile", c.steamID)

	return cache.Remember(ctx, key, c.cacheTTL, func(ctx context.Context) (*data.SteamProfile, error) {
		res, err := c.api.Query(url.Values{
			"key":      {c.apiKey},
			"steamids": {c.steamID},
			"format":   {"json"},
		}).Get(ctx, "/ISteamUser/GetPlayerSummaries/v2/")
		if err != nil {
			return nil, err
		}
		if !res.Successful() {
			return nil, fmt.Errorf("steam player summary returned status %d", res.Status)
		}

		payload, err := res.JSON[playerSummariesResponse]()
		if err != nil {
			return nil, err
		}
		if len(payload.Response.Players) == 0 {
			return nil, errors.New("steam player summary returned no players")
		}

		p := payload.Response.Players[0]
		profile := &data.SteamProfile{
			SteamID:     p.SteamID,
			PersonaName: p.PersonaName,
			AvatarURL:   p.AvatarFull,
			ProfileURL:  p.ProfileURL,
		}
		if strings.TrimSpace(p.GameExtraInfo) != "" {
			game := p.GameExtraInfo
			profile.CurrentGame = &game
		}

		return profile, nil
	})
}

func (c *Client) fetchAchievements(ctx context.Context, appID int) (achievementBundle, error) {
	key := fmt.Sprintf("steam:%s:achievements:%d", c.steamID, appID)

	return cache.Remember(ctx, key, c.cacheTTL, func(ctx context.Context) (achievementBundle, error) {
		var (
			statsRes  *httpclient.Response
			statsErr  error
			schemaRes *httpclient.Response
			schemaErr error
		)

		_ = task.Run(ctx,
			func(ctx context.Context) error {
				statsRes, statsErr = c.api.Query(url.Values{
					"key":     {c.apiKey},
					"steamid": {c.steamID},
					"appid":   {strconv.Itoa(appID)},
					"l":       {"english"},
					"format":  {"json"},
				}).Get(ctx, "/ISteamUserStats/GetPlayerAchievements/v1/")
				return nil
			},
			func(ctx context.Context) error {
				schemaRes, schemaErr = c.api.Query(url.Values{
					"key":    {c.apiKey},
					"appid":  {strconv.Itoa(appID)},
					"l":      {"english"},
					"format": {"json"},
				}).Get(ctx, "/ISteamUserStats/GetSchemaForGame/v2/")
				return nil
			},
		)

		if statsErr != nil {
			return achievementBundle{}, statsErr
		}
		if statsRes.ServerError() || statsRes.Status == http.StatusUnauthorized || statsRes.Status == http.StatusForbidden {
			return achievementBundle{}, fmt.Errorf("steam achievements returned status %d", statsRes.Status)
		}

		statsPayload, err := statsRes.JSON[playerAchievementsResponse]()
		if err != nil {
			if !statsRes.Successful() {
				return achievementBundle{
					Achievements: []data.SteamAchievement{},
					NoStats:      true,
				}, nil
			}
			return achievementBundle{}, err
		}

		if !statsPayload.PlayerStats.Success {
			return achievementBundle{
				Achievements: []data.SteamAchievement{},
				NoStats:      true,
			}, nil
		}

		var schemaList []schemaAchievementDTO
		if schemaErr == nil && schemaRes.Successful() {
			if schemaPayload, err := schemaRes.JSON[gameSchemaResponse](); err == nil {
				schemaList = schemaPayload.Game.AvailableGameStats.Achievements
			}
		}

		achievements := mergeAchievements(statsPayload.PlayerStats.Achievements, schemaList)
		summary := summarizeAchievements(achievements)

		return achievementBundle{
			Achievements: achievements,
			Summary:      summary,
			NoStats:      len(achievements) == 0,
		}, nil
	})
}

func mergeAchievements(player []playerAchievementDTO, schema []schemaAchievementDTO) []data.SteamAchievement {
	playerByAPI := make(map[string]playerAchievementDTO, len(player))
	for _, p := range player {
		playerByAPI[p.APIName] = p
	}

	if len(schema) == 0 {
		out := make([]data.SteamAchievement, 0, len(player))
		for _, p := range player {
			name := p.Name
			if name == "" {
				name = p.APIName
			}
			item := data.SteamAchievement{
				APIName:     p.APIName,
				Name:        name,
				Description: p.Description,
				Achieved:    p.Achieved == 1,
			}
			if item.Achieved && p.UnlockTime > 0 {
				unlockedAt := formatUnixDate(p.UnlockTime)
				item.UnlockedAt = &unlockedAt
			}
			out = append(out, item)
		}
		return out
	}

	out := make([]data.SteamAchievement, 0, len(schema))
	for _, s := range schema {
		p := playerByAPI[s.Name]
		name := s.DisplayName
		if name == "" {
			name = p.Name
		}
		if name == "" {
			name = s.Name
		}
		desc := s.Description
		if desc == "" {
			desc = p.Description
		}

		item := data.SteamAchievement{
			APIName:     s.Name,
			Name:        name,
			Description: desc,
			Achieved:    p.Achieved == 1,
		}
		if item.Achieved && p.UnlockTime > 0 {
			unlockedAt := formatUnixDate(p.UnlockTime)
			item.UnlockedAt = &unlockedAt
		}
		if s.Icon != "" {
			icon := s.Icon
			item.IconURL = &icon
		}
		if s.IconGray != "" {
			iconGray := s.IconGray
			item.IconGrayURL = &iconGray
		}
		out = append(out, item)
	}

	return out
}

func summarizeAchievements(achievements []data.SteamAchievement) *data.SteamAchievementSummary {
	total := len(achievements)
	if total == 0 {
		return nil
	}

	unlocked := 0
	for _, a := range achievements {
		if a.Achieved {
			unlocked++
		}
	}

	percent := int(math.Round(float64(unlocked) * 100.0 / float64(total)))
	return &data.SteamAchievementSummary{
		Unlocked: unlocked,
		Total:    total,
		Percent:  percent,
	}
}

func applyOwnedGameToSummary(summary *data.GameSummary, info ownedGameInfo) {
	if info.PlaytimeForever > 0 {
		hours := minutesToRoundedHours(info.PlaytimeForever)
		summary.HoursPlayed = &hours
	}
	if info.Playtime2Weeks > 0 {
		recent := minutesToRoundedHours(info.Playtime2Weeks)
		summary.RecentHoursPlayed = &recent
	}
	if info.RtimeLastPlayed > 0 {
		summary.LastPlayed = formatUnixDate(info.RtimeLastPlayed)
	}
}

func minutesToRoundedHours(minutes int) int {
	return int(math.Round(float64(minutes) / 60.0))
}

func formatUnixDate(unixSec int64) string {
	return time.Unix(unixSec, 0).UTC().Format("2006-01-02")
}
