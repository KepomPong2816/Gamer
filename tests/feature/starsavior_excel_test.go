package feature_test

import (
	"path/filepath"
	"strings"
	"testing"

	"github.com/xuri/excelize/v2"
	"go.laravel.com/webtest"

	"app/data"
	"app/tests"
)

func TestStarSaviorPageLoadsExcelCharactersAndArcana(t *testing.T) {
	client := tests.New(t)

	client.Get("/games/starsavior").
		AssertOK().
		AssertProp("game.details.kind", "starsavior").
		AssertProp("game.details.excelSource.loaded", true).
		AssertProp("game.details.saviors.0.name", "Tyria").
		AssertProp("game.details.saviors.0.title", "Executor").
		AssertProp("game.details.saviors.0.role", "Striker").
		AssertProp("game.details.saviors.0.attribute", "Sun").
		AssertProp("game.details.saviors.0.stars", 3).
		AssertProp("game.details.saviors.0.stellarSigil", 4).
		AssertProp("game.details.saviors.0.combatPower", 89687).
		AssertProp("game.details.saviors.0.stats.atk", 13341).
		AssertProp("game.details.saviors.0.stats.hp", 59084).
		AssertProp("game.details.saviors.0.stellarArchive.grade", "SF").
		AssertProp("game.details.saviors.0.gearSets.0", "Insight Set").
		AssertProp("game.details.saviors.0.gearSets.1", "Valor Set").
		AssertProp("game.details.arcanas.0.breakLimit", 3).
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Scope("game.details", func(d *webtest.JSON) {
				d.CountBetween("saviors", 3, 200).
					CountBetween("arcanas", 1, 200).
					Etc()
			})
		})

	client.GetJSON("/api/games/starsavior").
		AssertOK().
		AssertJSONPath("details.excelSource.loaded", true).
		AssertJSONPath("details.saviors.0.name", "Tyria").
		AssertJSONPath("details.saviors.0.gearSets.0", "Insight Set")
}

func TestStarSaviorExcelLoaderHandlesEmptyCellsAndClamping(t *testing.T) {
	tmpFile := filepath.Join(t.TempDir(), "starsavior_test.xlsx")

	f := excelize.NewFile()
	if err := f.SetSheetName("Sheet1", "Characters"); err != nil {
		t.Fatal(err)
	}
	if _, err := f.NewSheet("Arcana"); err != nil {
		t.Fatal(err)
	}

	charHeaders := []any{
		"Name", "Title", "Role", "Attribute", "Rarity", "Stars", "StellarSigil",
		"Level", "ATK", "Gear1", "Gear Set 1 ", "Gear Set 2 ", "Gear Set 3",
	}
	charRow := []any{
		"MinimalChar", "Vanguard", "Defender", "Moon", "", 9, 12,
		"", "", "T2 +15 | ATK%", "Insight Set", "Valor Set", "",
	}
	supportRow := []any{
		"Asherah", "Witch of Favoritism", "Support", "Order", "SSR", 1, 0,
		295, "", "", "", "", "",
	}
	altRow := []any{
		"Asherah", "Waltz of Starlight", "Supporter", "Order", "SSR", 2, 0,
		295, "", "", "", "", "",
	}
	if err := f.SetSheetRow("Characters", "A1", &charHeaders); err != nil {
		t.Fatal(err)
	}
	if err := f.SetSheetRow("Characters", "A2", &charRow); err != nil {
		t.Fatal(err)
	}
	if err := f.SetSheetRow("Characters", "A3", &supportRow); err != nil {
		t.Fatal(err)
	}
	if err := f.SetSheetRow("Characters", "A4", &altRow); err != nil {
		t.Fatal(err)
	}

	arcHeaders := []any{"Name", "Level", "BreakLimit"}
	arcHigh := []any{"OverLimit", 50, 7}
	arcLow := []any{"NegativeLimit", 1, -2}
	if err := f.SetSheetRow("Arcana", "A1", &arcHeaders); err != nil {
		t.Fatal(err)
	}
	if err := f.SetSheetRow("Arcana", "A2", &arcHigh); err != nil {
		t.Fatal(err)
	}
	if err := f.SetSheetRow("Arcana", "A3", &arcLow); err != nil {
		t.Fatal(err)
	}

	if err := f.SaveAs(tmpFile); err != nil {
		t.Fatal(err)
	}
	_ = f.Close()

	saviors, arcanas, meta, ok := data.LoadStarSaviorExcel(tmpFile)
	if !ok || meta == nil || !meta.Loaded {
		t.Fatalf("expected workbook to load successfully")
	}
	if len(saviors) != 3 || saviors[0].Name != "MinimalChar" {
		t.Fatalf("unexpected saviors: %+v", saviors)
	}
	if saviors[0].Title == nil || *saviors[0].Title != "Vanguard" {
		t.Fatalf("expected title Vanguard, got %+v", saviors[0].Title)
	}
	if saviors[0].Attribute == nil || *saviors[0].Attribute != "Moon" {
		t.Fatalf("expected attribute Moon, got %+v", saviors[0].Attribute)
	}
	if saviors[0].Stars == nil || *saviors[0].Stars != 3 {
		t.Fatalf("expected Stars clamped to 3, got %+v", saviors[0].Stars)
	}
	if saviors[0].StellarSigil == nil || *saviors[0].StellarSigil != 7 {
		t.Fatalf("expected StellarSigil clamped to 7, got %+v", saviors[0].StellarSigil)
	}
	if saviors[0].Stats != nil {
		t.Fatalf("expected nil stats for empty stat cells, got %+v", saviors[0].Stats)
	}
	if len(saviors[0].Gear) != 6 || !saviors[0].Gear[0].Equipped || saviors[0].Gear[1].Equipped {
		t.Fatalf("unexpected gear parsing: %+v", saviors[0].Gear)
	}
	if saviors[0].Gear[0].Tier == nil || *saviors[0].Gear[0].Tier != "T2" {
		t.Fatalf("expected Gear1 tier T2, got %+v", saviors[0].Gear[0])
	}
	if len(saviors[0].GearSets) != 2 || saviors[0].GearSets[0] != "Insight Set" || saviors[0].GearSets[1] != "Valor Set" {
		t.Fatalf("expected GearSets [Insight Set, Valor Set], got %+v", saviors[0].GearSets)
	}
	if saviors[1].Role != "Supporter" {
		t.Fatalf("expected Role Support normalized to Supporter, got %q", saviors[1].Role)
	}
	if saviors[1].ID != "asherah" || saviors[2].ID != "asherah-2" {
		t.Fatalf("expected unique IDs for duplicate names, got %q and %q", saviors[1].ID, saviors[2].ID)
	}

	if len(arcanas) != 2 {
		t.Fatalf("expected 2 arcanas, got %d", len(arcanas))
	}
	if arcanas[0].BreakLimit != 3 {
		t.Fatalf("expected BreakLimit clamped to 3, got %d", arcanas[0].BreakLimit)
	}
	if arcanas[1].BreakLimit != 0 {
		t.Fatalf("expected BreakLimit clamped to 0, got %d", arcanas[1].BreakLimit)
	}
}

func TestApplyStarSaviorExcelValidationsAddsGearSetDropdownsWithoutDuplication(t *testing.T) {
	tmpFile := filepath.Join(t.TempDir(), "starsavior_validations.xlsx")
	if err := data.GenerateStarSaviorExcelTemplate(tmpFile); err != nil {
		t.Fatalf("GenerateStarSaviorExcelTemplate failed: %v", err)
	}
	if err := data.ApplyStarSaviorExcelValidations(tmpFile); err != nil {
		t.Fatalf("first ApplyStarSaviorExcelValidations failed: %v", err)
	}
	if err := data.ApplyStarSaviorExcelValidations(tmpFile); err != nil {
		t.Fatalf("second ApplyStarSaviorExcelValidations failed: %v", err)
	}

	f, err := excelize.OpenFile(tmpFile)
	if err != nil {
		t.Fatalf("OpenFile failed: %v", err)
	}
	defer func() { _ = f.Close() }()

	dvs, err := f.GetDataValidations("Characters")
	if err != nil {
		t.Fatalf("GetDataValidations failed: %v", err)
	}
	if len(dvs) != 10 {
		t.Fatalf("expected 10 unique data validations on Characters, got %d", len(dvs))
	}

	seen := make(map[string]string, len(dvs))
	for _, dv := range dvs {
		if _, dup := seen[dv.Sqref]; dup {
			t.Fatalf("duplicate data validation sqref %q", dv.Sqref)
		}
		seen[dv.Sqref] = dv.Formula1
	}

	expectedSets := []string{
		"Speed Set", "Defense Set", "Hit Set", "Resistance Set",
		"Attack Set", "Insight Set", "Valor Set", "Precision Set",
		"Health Set", "Destruction Set", "Barrier Set", "Annihilation Set",
	}
	for _, sqref := range []string{"AS2:AS200", "AT2:AT200", "AU2:AU200"} {
		formula, ok := seen[sqref]
		if !ok {
			t.Fatalf("missing Gear Set dropdown for %s; got sqrefs %+v", sqref, seen)
		}
		for _, setName := range expectedSets {
			if !strings.Contains(formula, setName) {
				t.Errorf("dropdown %s missing Gear Set %q (formula: %s)", sqref, setName, formula)
			}
		}
	}
}

func TestStarSaviorExcelLoaderMissingFileFallback(t *testing.T) {
	_, _, meta, ok := data.LoadStarSaviorExcel(filepath.Join(t.TempDir(), "does-not-exist.xlsx"))
	if ok || meta == nil || meta.Loaded {
		t.Fatalf("expected ok=false and meta.Loaded=false for missing workbook")
	}
}
