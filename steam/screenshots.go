package steam

import (
	"context"
	"fmt"
	"html"
	"net/url"
	"regexp"
	"strconv"
	"strings"

	"go.laravel.com/cache"

	"app/data"
)

const maxScreenshots = 12

var (
	fileDetailsIDPattern = regexp.MustCompile(`sharedfiles/filedetails/\?id=(\d+)`)
	ugcImageURLPattern   = regexp.MustCompile(`https?://(?:images\.steamusercontent\.com|steamuserimages-a\.akamaihd\.net)/ugc/[^\s"'()<>]+`)
	hoverTitlePattern    = regexp.MustCompile(`(?is)class=["'][^"']*imgWallHoverDescription[^"']*["'][^>]*>\s*([^<]+?)\s*<`)
	attrTitlePattern     = regexp.MustCompile(`(?i)\b(?:data-title|alt|title)=["']([^"']+)["']`)
)

func (c *Client) fetchScreenshots(ctx context.Context, appID int) ([]data.SteamScreenshot, error) {
	key := fmt.Sprintf("steam:%s:screenshots:%d", c.steamID, appID)

	return cache.Remember(ctx, key, c.cacheTTL, func(ctx context.Context) ([]data.SteamScreenshot, error) {
		path := "/profiles/" + url.PathEscape(c.steamID) + "/screenshots/"
		res, err := c.community.Query(url.Values{
			"appid":        {strconv.Itoa(appID)},
			"sort":         {"newestfirst"},
			"browsefilter": {"myfiles"},
			"view":         {"grid"},
		}).Get(ctx, path)
		if err != nil {
			return nil, err
		}
		if res.ServerError() {
			return nil, fmt.Errorf("steam community returned status %d", res.Status)
		}
		if !res.Successful() {
			return []data.SteamScreenshot{}, nil
		}

		return ParseScreenshotsHTML(res.Text(), maxScreenshots), nil
	})
}

// ParseScreenshotsHTML extracts up to limit public screenshot cards from a Steam Community screenshots page.
func ParseScreenshotsHTML(body string, limit int) []data.SteamScreenshot {
	result := make([]data.SteamScreenshot, 0)
	if body == "" || limit <= 0 {
		return result
	}

	matches := fileDetailsIDPattern.FindAllStringSubmatchIndex(body, -1)
	if len(matches) == 0 {
		return result
	}

	seen := make(map[string]struct{}, len(matches))
	for i, loc := range matches {
		if len(result) >= limit {
			break
		}

		id := body[loc[2]:loc[3]]
		if _, exists := seen[id]; exists {
			continue
		}

		windowEnd := loc[1] + 2500
		if windowEnd > len(body) {
			windowEnd = len(body)
		}
		if i+1 < len(matches) && matches[i+1][0] < windowEnd {
			windowEnd = matches[i+1][0]
		}
		window := body[loc[0]:windowEnd]

		rawImg := ugcImageURLPattern.FindString(window)
		if rawImg == "" {
			backStart := loc[0] - 600
			if backStart < 0 {
				backStart = 0
			}
			window = body[backStart:loc[1]]
			rawImg = ugcImageURLPattern.FindString(window)
		}
		if rawImg == "" {
			continue
		}

		seen[id] = struct{}{}

		thumbURL := html.UnescapeString(rawImg)
		fullURL := stripQuery(thumbURL)
		sourceURL := "https://steamcommunity.com/sharedfiles/filedetails/?id=" + id

		shot := data.SteamScreenshot{
			ID:           id,
			ImageURL:     fullURL,
			ThumbnailURL: &thumbURL,
			SourceURL:    &sourceURL,
		}

		if title := extractScreenshotTitle(window); title != "" {
			shot.Title = &title
		}

		result = append(result, shot)
	}

	return result
}

func stripQuery(rawURL string) string {
	if idx := strings.IndexByte(rawURL, '?'); idx != -1 {
		return rawURL[:idx]
	}
	return rawURL
}

func extractScreenshotTitle(snippet string) string {
	if m := hoverTitlePattern.FindStringSubmatch(snippet); len(m) > 1 {
		title := strings.TrimSpace(html.UnescapeString(m[1]))
		if title != "" {
			return title
		}
	}
	if m := attrTitlePattern.FindStringSubmatch(snippet); len(m) > 1 {
		title := strings.TrimSpace(html.UnescapeString(m[1]))
		if title != "" {
			return title
		}
	}
	return ""
}
