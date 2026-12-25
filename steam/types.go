package steam

import "app/data"

type ownedGamesResponse struct {
	Response struct {
		GameCount int            `json:"game_count"`
		Games     []ownedGameDTO `json:"games"`
	} `json:"response"`
}

type ownedGameDTO struct {
	AppID           int    `json:"appid"`
	Name            string `json:"name"`
	PlaytimeForever int    `json:"playtime_forever"`
	Playtime2Weeks  int    `json:"playtime_2weeks"`
	RtimeLastPlayed int64  `json:"rtime_last_played"`
}

type playerSummariesResponse struct {
	Response struct {
		Players []playerSummaryDTO `json:"players"`
	} `json:"response"`
}

type playerSummaryDTO struct {
	SteamID       string `json:"steamid"`
	PersonaName   string `json:"personaname"`
	ProfileURL    string `json:"profileurl"`
	AvatarFull    string `json:"avatarfull"`
	GameExtraInfo string `json:"gameextrainfo"`
}

type playerAchievementsResponse struct {
	PlayerStats struct {
		SteamID      string                 `json:"steamID"`
		GameName     string                 `json:"gameName"`
		Success      bool                   `json:"success"`
		Error        string                 `json:"error"`
		Achievements []playerAchievementDTO `json:"achievements"`
	} `json:"playerstats"`
}

type playerAchievementDTO struct {
	APIName     string `json:"apiname"`
	Achieved    int    `json:"achieved"`
	UnlockTime  int64  `json:"unlocktime"`
	Name        string `json:"name"`
	Description string `json:"description"`
}

type gameSchemaResponse struct {
	Game struct {
		GameName           string `json:"gameName"`
		AvailableGameStats struct {
			Achievements []schemaAchievementDTO `json:"achievements"`
		} `json:"availableGameStats"`
	} `json:"game"`
}

type schemaAchievementDTO struct {
	Name        string `json:"name"`
	DisplayName string `json:"displayName"`
	Description string `json:"description"`
	Icon        string `json:"icon"`
	IconGray    string `json:"icongray"`
}

// Exported fields are required for JSON serialization in cache.Remember.
type ownedGameInfo struct {
	AppID           int   `json:"appId"`
	PlaytimeForever int   `json:"playtimeForever"`
	Playtime2Weeks  int   `json:"playtime2Weeks"`
	RtimeLastPlayed int64 `json:"rtimeLastPlayed"`
}

// Exported fields are required for JSON serialization in cache.Remember.
type achievementBundle struct {
	Achievements []data.SteamAchievement       `json:"achievements"`
	Summary      *data.SteamAchievementSummary `json:"summary,omitempty"`
	NoStats      bool                          `json:"noStats"`
}
