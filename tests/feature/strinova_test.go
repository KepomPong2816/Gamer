package feature_test

import (
	"encoding/json"
	"testing"

	"go.laravel.com/webtest"

	"app/data"
	"app/tests"
)

func TestStrinovaPageAndAPIReturnFullUnlockedRoster(t *testing.T) {
	client := tests.New(t)

	client.Get("/games/strinova").
		AssertOK().
		AssertInertia("Games/Show").
		AssertProp("game.summary.slug", "strinova").
		AssertProp("game.details.kind", "strinova").
		AssertProp("game.steam.appId", 1282270).
		AssertProp("game.details.unlockedCount", 24).
		AssertProp("game.details.totalAgents", 24).
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("game.details", func(d *webtest.JSON) {
				d.Equals("kind", "strinova").
					Equals("accountLevel", 68).
					Equals("rankedTier", "Electron III").
					Equals("preferredMode", "Demolition").
					Equals("favoriteFaction", "P.U.S").
					Equals("unlockedCount", 24).
					Equals("totalAgents", 24).
					Count("agents", 24)
			})
		})

	res := client.GetJSON("/api/games/strinova").
		AssertOK().
		AssertJSONPath("summary.slug", "strinova").
		AssertJSONPath("details.kind", "strinova").
		AssertJSONPath("steam.appId", 1282270).
		AssertJSONCount("details.agents", 24)

	var payload struct {
		Summary data.GameSummary    `json:"summary"`
		Details data.StrinovaData   `json:"details"`
		Steam   *data.SteamGameData `json:"steam"`
	}
	if err := json.Unmarshal([]byte(res.Body), &payload); err != nil {
		t.Fatalf("failed to decode /api/games/strinova response: %v", err)
	}

	if payload.Steam == nil || payload.Steam.AppID != 1282270 {
		t.Fatalf("expected steam.appId == 1282270, got %+v", payload.Steam)
	}

	factionCounts := map[string]int{}
	for _, agent := range payload.Details.Agents {
		if !agent.Unlocked {
			t.Errorf("expected agent %q to be unlocked", agent.ID)
		}
		factionCounts[agent.Faction]++
	}

	expected := map[string]int{
		"P.U.S":        8,
		"The Scissors": 9,
		"Urbino":       7,
	}
	for faction, want := range expected {
		if got := factionCounts[faction]; got != want {
			t.Errorf("faction %q count = %d, want %d", faction, got, want)
		}
	}
}
