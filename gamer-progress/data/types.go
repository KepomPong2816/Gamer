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

// GameSummary holds top-level metadata and summary metrics for a tracked game.
type GameSummary struct {
	Slug              string          `json:"slug"`
	Name              string          `json:"name"`
	ShortName         string          `json:"shortName"`
	Genre             string          `json:"genre"`
	Platform          string          `json:"platform"`
	Status            string          `json:"status"`
	AccountRankLabel  string          `json:"accountRankLabel"`
	CompletionPercent int             `json:"completionPercent"`
	CurrentObjective  string          `json:"currentObjective"`
	LastPlayed        string          `json:"lastPlayed"`
	HoursPlayed       *int            `json:"hoursPlayed,omitempty"`
	HeroImageURL      string          `json:"heroImageUrl"`
	LogoURL           string          `json:"logoUrl"`
	IconURL           string          `json:"iconUrl"`
	Theme             GameTheme       `json:"theme"`
	HighlightStats    []HighlightStat `json:"highlightStats"`
}

// StarSaviorUnit represents a StarSavior roster character.
type StarSaviorUnit struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	Role          string `json:"role"`
	Rarity        string `json:"rarity"`
	Level         int    `json:"level"`
	MaxLevel      int    `json:"maxLevel"`
	BondLevel     int    `json:"bondLevel"`
	BuildStatus   string `json:"buildStatus"`
	ThumbnailURL  string `json:"thumbnailUrl"`
	StandImageURL string `json:"standImageUrl"`
	BackImageURL  string `json:"backImageUrl"`
}

// StarSaviorData holds game-specific progression details for StarSavior.
type StarSaviorData struct {
	Kind                 string           `json:"kind"`
	JourneyChapter       string           `json:"journeyChapter"`
	ArcanaProgress       string           `json:"arcanaProgress"`
	ActiveEventName      string           `json:"activeEventName"`
	ActiveEventBannerURL string           `json:"activeEventBannerUrl"`
	Saviors              []StarSaviorUnit `json:"saviors"`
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

// GameDetail holds the complete payload for a game's detail view and API endpoint.
type GameDetail struct {
	Summary       GameSummary  `json:"summary"`
	Description   string       `json:"description"`
	HeroVideoURL  *string      `json:"heroVideoUrl,omitempty"`
	HeroPosterURL string       `json:"heroPosterUrl"`
	Milestones    []Milestone  `json:"milestones"`
	Gallery       []MediaAsset `json:"gallery"`
	Details       any          `json:"details"`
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
