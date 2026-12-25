package data

// NavGameItem represents a game navigation entry shared across every Inertia response.
type NavGameItem struct {
	Slug              string `json:"slug"`
	Name              string `json:"name"`
	ShortName         string `json:"shortName"`
	IconURL           string `json:"iconUrl"`
	AccentColor       string `json:"accentColor"`
	CompletionPercent int    `json:"completionPercent"`
}

// MediaAsset describes an image, self-hosted video, or YouTube embed in a game's gallery.
type MediaAsset struct {
	ID        string  `json:"id"`
	Title     string  `json:"title"`
	Category  string  `json:"category"`
	URL       string  `json:"url"`
	PosterURL *string `json:"posterUrl,omitempty"`
	Caption   *string `json:"caption,omitempty"`
}

// Milestone represents a tracked progression goal for a game.
type Milestone struct {
	ID           string  `json:"id"`
	Title        string  `json:"title"`
	Category     string  `json:"category"`
	Completed    bool    `json:"completed"`
	ProgressText string  `json:"progressText"`
	CompletedAt  *string `json:"completedAt,omitempty"`
}

// ActivityLog represents a chronological progress update shown on the Dashboard timeline.
type ActivityLog struct {
	ID       string `json:"id"`
	GameSlug string `json:"gameSlug"`
	GameName string `json:"gameName"`
	Title    string `json:"title"`
	Detail   string `json:"detail"`
	Date     string `json:"date"`
	Tag      string `json:"tag"`
}

// GameTheme holds the visual accent tokens consumed by the frontend theme system.
type GameTheme struct {
	PrimaryHex       string `json:"primaryHex"`
	SecondaryHex     string `json:"secondaryHex"`
	BadgeBgClass     string `json:"badgeBgClass"`
	HeroOverlayClass string `json:"heroOverlayClass"`
}

// HighlightStat represents a compact metric badge on a game summary card.
type HighlightStat struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

// SteamAchievementSummary represents unlocked vs total Steam achievements for a game.
type SteamAchievementSummary struct {
	Unlocked int `json:"unlocked"`
	Total    int `json:"total"`
	Percent  int `json:"percent"`
}

// SteamProfile represents public Steam player profile metadata shown on the Dashboard.
type SteamProfile struct {
	SteamID     string  `json:"steamId"`
	PersonaName string  `json:"personaName"`
	AvatarURL   string  `json:"avatarUrl"`
	ProfileURL  string  `json:"profileUrl"`
	CurrentGame *string `json:"currentGame,omitempty"`
}

// SteamSyncMeta communicates Steam Web API sync status and timestamp without exposing secrets.
type SteamSyncMeta struct {
	Status   string  `json:"status"`
	SyncedAt *string `json:"syncedAt,omitempty"`
	Message  *string `json:"message,omitempty"`
}

// SteamAchievement represents a single Steam achievement merged with game schema metadata.
type SteamAchievement struct {
	APIName     string  `json:"apiName"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Achieved    bool    `json:"achieved"`
	UnlockedAt  *string `json:"unlockedAt,omitempty"`
	IconURL     *string `json:"iconUrl,omitempty"`
	IconGrayURL *string `json:"iconGrayUrl,omitempty"`
}

// SteamScreenshot represents a public screenshot entry fetched from Steam Community.
type SteamScreenshot struct {
	ID           string  `json:"id"`
	ImageURL     string  `json:"imageUrl"`
	ThumbnailURL *string `json:"thumbnailUrl,omitempty"`
	Title        *string `json:"title,omitempty"`
	SourceURL    *string `json:"sourceUrl,omitempty"`
}

// SteamGameData holds live Steam enrichment data attached to a GameDetail response.
type SteamGameData struct {
	AppID              int                      `json:"appId"`
	StoreURL           string                   `json:"storeUrl"`
	Status             string                   `json:"status"`
	SyncedAt           *string                  `json:"syncedAt,omitempty"`
	TotalHours         *int                     `json:"totalHours,omitempty"`
	RecentHours        *int                     `json:"recentHours,omitempty"`
	LastPlayed         *string                  `json:"lastPlayed,omitempty"`
	Achievements       []SteamAchievement       `json:"achievements"`
	AchievementSummary *SteamAchievementSummary `json:"achievementSummary,omitempty"`
	Screenshots        []SteamScreenshot        `json:"screenshots"`
}

// GameSummary holds top-level metadata and summary metrics for a tracked game.
type GameSummary struct {
	Slug               string                   `json:"slug"`
	Name               string                   `json:"name"`
	ShortName          string                   `json:"shortName"`
	Genre              string                   `json:"genre"`
	Platform           string                   `json:"platform"`
	Status             string                   `json:"status"`
	AccountRankLabel   string                   `json:"accountRankLabel"`
	CompletionPercent  int                      `json:"completionPercent"`
	CurrentObjective   string                   `json:"currentObjective"`
	LastPlayed         string                   `json:"lastPlayed"`
	HoursPlayed        *int                     `json:"hoursPlayed,omitempty"`
	SteamAppID         *int                     `json:"steamAppId,omitempty"`
	RecentHoursPlayed  *int                     `json:"recentHoursPlayed,omitempty"`
	AchievementSummary *SteamAchievementSummary `json:"achievementSummary,omitempty"`
	HeroImageURL       string                   `json:"heroImageUrl"`
	LogoURL            string                   `json:"logoUrl"`
	IconURL            string                   `json:"iconUrl"`
	Theme              GameTheme                `json:"theme"`
	HighlightStats     []HighlightStat          `json:"highlightStats"`
}

// StarSaviorStats holds optional core combat stats displayed on the Default tab of the character modal.
type StarSaviorStats struct {
	ATK       *int    `json:"atk,omitempty"`
	HP        *int    `json:"hp,omitempty"`
	DEF       *int    `json:"def,omitempty"`
	SPD       *int    `json:"spd,omitempty"`
	CritRate  *string `json:"critRate,omitempty"`
	CritDmg   *string `json:"critDmg,omitempty"`
	EffectHit *string `json:"effectHit,omitempty"`
	EffectRes *string `json:"effectRes,omitempty"`
}

// StarSaviorSkill represents one of the 4 character skills shown in the Skills tab.
type StarSaviorSkill struct {
	Slot  string  `json:"slot"`
	Name  *string `json:"name,omitempty"`
	Level *int    `json:"level,omitempty"`
}

// StarSaviorArchive holds Stellar Archive summary grade, power, and 5 Journey stat pillars.
type StarSaviorArchive struct {
	Grade *string `json:"grade,omitempty"`
	Power *int    `json:"power,omitempty"`
	SB    *int    `json:"sb,omitempty"`
	SE    *int    `json:"se,omitempty"`
	SG    *int    `json:"sg,omitempty"`
	C     *int    `json:"c,omitempty"`
	E     *int    `json:"e,omitempty"`
}

// StarSaviorGearSlot represents one of the 6 equipment slots on a StarSavior character.
type StarSaviorGearSlot struct {
	Slot     string  `json:"slot"`
	Label    *string `json:"label,omitempty"`
	Tier     *string `json:"tier,omitempty"`
	Enhance  *string `json:"enhance,omitempty"`
	SetName  *string `json:"setName,omitempty"`
	Equipped bool    `json:"equipped"`
}

// StarSaviorUnit represents a StarSavior roster character.
type StarSaviorUnit struct {
	ID             string               `json:"id"`
	Name           string               `json:"name"`
	Role           string               `json:"role"`
	Rarity         string               `json:"rarity"`
	Level          int                  `json:"level"`
	MaxLevel       int                  `json:"maxLevel"`
	BondLevel      int                  `json:"bondLevel"`
	BuildStatus    string               `json:"buildStatus"`
	ThumbnailURL   string               `json:"thumbnailUrl"`
	StandImageURL  string               `json:"standImageUrl"`
	BackImageURL   string               `json:"backImageUrl"`
	Title          *string              `json:"title,omitempty"`
	Attribute      *string              `json:"attribute,omitempty"`
	Element        *string              `json:"element,omitempty"`
	Stars          *int                 `json:"stars,omitempty"`
	StellarSigil   *int                 `json:"stellarSigil,omitempty"`
	StarLink       *bool                `json:"starLink,omitempty"`
	CombatPower    *int                 `json:"combatPower,omitempty"`
	Resonance      *int                 `json:"resonance,omitempty"`
	AffectionLevel *int                 `json:"affectionLevel,omitempty"`
	Stats          *StarSaviorStats     `json:"stats,omitempty"`
	Skills         []StarSaviorSkill    `json:"skills,omitempty"`
	StellarArchive *StarSaviorArchive   `json:"stellarArchive,omitempty"`
	Gear           []StarSaviorGearSlot `json:"gear,omitempty"`
	GearSets       []string             `json:"gearSets,omitempty"`
}

// StarSaviorArcana represents an owned Arcana card tracked via Excel.
type StarSaviorArcana struct {
	ID         string  `json:"id"`
	Name       string  `json:"name"`
	Level      *int    `json:"level,omitempty"`
	BreakLimit int     `json:"breakLimit"`
	ImageURL   *string `json:"imageUrl,omitempty"`
	Notes      *string `json:"notes,omitempty"`
}

// StarSaviorExcelMeta exposes sync metadata for the local StarSavior Excel workbook.
type StarSaviorExcelMeta struct {
	Path           string  `json:"path"`
	Loaded         bool    `json:"loaded"`
	LoadedAt       *string `json:"loadedAt,omitempty"`
	CharacterCount int     `json:"characterCount"`
	ArcanaCount    int     `json:"arcanaCount"`
}

// StarSaviorData holds game-specific progression details for StarSavior.
type StarSaviorData struct {
	Kind                 string               `json:"kind"`
	JourneyChapter       string               `json:"journeyChapter"`
	ArcanaProgress       string               `json:"arcanaProgress"`
	ActiveEventName      string               `json:"activeEventName"`
	ActiveEventBannerURL string               `json:"activeEventBannerUrl"`
	Saviors              []StarSaviorUnit     `json:"saviors"`
	Arcanas              []StarSaviorArcana   `json:"arcanas"`
	ExcelSource          *StarSaviorExcelMeta `json:"excelSource,omitempty"`
}

// Gf2Doll represents a Tactical Doll in Girls' Frontline 2: Exilium.
type Gf2Doll struct {
	ID               string  `json:"id"`
	Name             string  `json:"name"`
	WeaponClass      string  `json:"weaponClass"`
	Rarity           string  `json:"rarity"`
	Level            int     `json:"level"`
	NeuralHelixStage string  `json:"neuralHelixStage"`
	Fortification    string  `json:"fortification"`
	AvatarURL        string  `json:"avatarUrl"`
	PortraitURL      string  `json:"portraitUrl"`
	PreviewVideoURL  *string `json:"previewVideoUrl,omitempty"`
}

// Gf2Data holds game-specific progression details for Girls' Frontline 2: Exilium.
type Gf2Data struct {
	Kind            string    `json:"kind"`
	CommanderLevel  int       `json:"commanderLevel"`
	CampaignChapter string    `json:"campaignChapter"`
	WeeklyBossTier  string    `json:"weeklyBossTier"`
	PlatoonName     string    `json:"platoonName"`
	Dolls           []Gf2Doll `json:"dolls"`
}

// EndfieldOperator represents an Operator in Arknights: Endfield.
type EndfieldOperator struct {
	ID         string `json:"id"`
	Name       string `json:"name"`
	Element    string `json:"element"`
	Role       string `json:"role"`
	Rarity     int    `json:"rarity"`
	Level      int    `json:"level"`
	EliteStage string `json:"eliteStage"`
	AvatarURL  string `json:"avatarUrl"`
	ArtworkURL string `json:"artworkUrl"`
}

// EndfieldData holds game-specific progression details for Arknights: Endfield.
type EndfieldData struct {
	Kind                string             `json:"kind"`
	EndministratorLevel int                `json:"endministratorLevel"`
	RegionExploration   string             `json:"regionExploration"`
	AICFactoryStatus    string             `json:"aicFactoryStatus"`
	PowerOutput         string             `json:"powerOutput"`
	Operators           []EndfieldOperator `json:"operators"`
}

// WarThunderBranch represents research progress for one nation/branch tree.
type WarThunderBranch struct {
	Branch          string `json:"branch"`
	Nation          string `json:"nation"`
	NationFlagURL   string `json:"nationFlagUrl"`
	HighestBR       string `json:"highestBr"`
	ResearchedCount int    `json:"researchedCount"`
	TotalCount      int    `json:"totalCount"`
}

// WarThunderVehicle represents a featured combat vehicle in War Thunder.
type WarThunderVehicle struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Nation       string `json:"nation"`
	Branch       string `json:"branch"`
	Rank         string `json:"rank"`
	BattleRating string `json:"battleRating"`
	Spaded       bool   `json:"spaded"`
	ImageURL     string `json:"imageUrl"`
	Notes        string `json:"notes"`
}

// WarThunderData holds game-specific progression details for War Thunder.
type WarThunderData struct {
	Kind               string              `json:"kind"`
	MarshalLevel       int                 `json:"marshalLevel"`
	PreferredMode      string              `json:"preferredMode"`
	SilverLionsBalance string              `json:"silverLionsBalance"`
	Branches           []WarThunderBranch  `json:"branches"`
	FeaturedVehicles   []WarThunderVehicle `json:"featuredVehicles"`
}

// StrinovaAgent represents a playable Superstring agent in Strinova.
type StrinovaAgent struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	Faction       string `json:"faction"`
	Role          string `json:"role"`
	PrimaryWeapon string `json:"primaryWeapon"`
	WeaponClass   string `json:"weaponClass"`
	Unlocked      bool   `json:"unlocked"`
	IsMain        bool   `json:"isMain"`
	BondLevel     int    `json:"bondLevel"`
	ActiveSkill   string `json:"activeSkill"`
	PassiveSkill  string `json:"passiveSkill"`
	UltimateSkill string `json:"ultimateSkill"`
	AvatarURL     string `json:"avatarUrl"`
	PortraitURL   string `json:"portraitUrl"`
}

// StrinovaData holds game-specific progression details for Strinova.
type StrinovaData struct {
	Kind            string          `json:"kind"`
	AccountLevel    int             `json:"accountLevel"`
	RankedTier      string          `json:"rankedTier"`
	PreferredMode   string          `json:"preferredMode"`
	FavoriteFaction string          `json:"favoriteFaction"`
	UnlockedCount   int             `json:"unlockedCount"`
	TotalAgents     int             `json:"totalAgents"`
	Agents          []StrinovaAgent `json:"agents"`
}

// GameDetail holds the complete payload for a game's detail view and API endpoint.
type GameDetail struct {
	Summary       GameSummary    `json:"summary"`
	Description   string         `json:"description"`
	HeroVideoURL  *string        `json:"heroVideoUrl,omitempty"`
	HeroPosterURL string         `json:"heroPosterUrl"`
	Milestones    []Milestone    `json:"milestones"`
	Gallery       []MediaAsset   `json:"gallery"`
	Details       any            `json:"details"`
	Steam         *SteamGameData `json:"steam,omitempty"`
}

// DashboardOverview holds aggregate KPI values displayed at the top of the Dashboard.
type DashboardOverview struct {
	TotalGames               int `json:"totalGames"`
	AverageCompletion        int `json:"averageCompletion"`
	TotalMilestonesCompleted int `json:"totalMilestonesCompleted"`
	TotalTrackedUnits        int `json:"totalTrackedUnits"`
}

func strPtr(s string) *string {
	return &s
}

func intPtr(v int) *int {
	return &v
}
