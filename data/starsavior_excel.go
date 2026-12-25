package data

import (
	"fmt"
	"math"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/xuri/excelize/v2"
)

// StarSaviorExcelPath is the default path for the owner-maintained StarSavior Excel tracker.
const StarSaviorExcelPath = "data/starsavior.xlsx"

var (
	starSaviorExcelMu    sync.RWMutex
	starSaviorExcelCache struct {
		path    string
		modTime time.Time
		size    int64
		saviors []StarSaviorUnit
		arcanas []StarSaviorArcana
		loaded  time.Time
	}

	nonSlugPattern = regexp.MustCompile(`[^a-z0-9]+`)

	starSaviorGearSlots = []string{"Weapon", "Gloves", "Armor", "Necklace", "Ring", "Boots"}
	starSaviorImgExts   = []string{".png", ".webp", ".avif", ".jpg", ".jpeg"}

	officialStarSaviorGearSets = []string{
		"Speed Set", "Defense Set", "Hit Set", "Resistance Set",
		"Attack Set", "Insight Set", "Valor Set", "Precision Set",
		"Health Set", "Destruction Set", "Barrier Set", "Annihilation Set",
	}

	characterHeaders = []string{
		"Name", "Title", "Role", "Attribute", "Rarity", "Stars", "StellarSigil",
		"Level", "MaxLevel", "StarLink", "CombatPower", "Resonance",
		"AffectionLevel", "BuildStatus", "Image",
		"ATK", "HP", "DEF", "SPD", "CritRate", "CritDmg", "EffectHit", "EffectRes",
		"PassiveSkill", "PassiveLv", "BasicSkill", "BasicLv",
		"SpecialSkill", "SpecialLv", "UltimateSkill", "UltimateLv",
		"ArchiveGrade", "ArchivePower", "ArchiveSB", "ArchiveSE", "ArchiveSG", "ArchiveC", "ArchiveE",
		"Gear1", "Gear2", "Gear3", "Gear4", "Gear5", "Gear6",
		"Gear Set 1", "Gear Set 2", "Gear Set 3",
	}

	arcanaHeaders = []string{"Name", "Level", "BreakLimit", "Image", "Notes"}
)

// ResolveStarSaviorExcelPath locates the Excel workbook whether executed from the repo root or tests/feature.
func ResolveStarSaviorExcelPath(path string) (string, bool) {
	candidates := []string{path}
	if !filepath.IsAbs(path) {
		candidates = append(candidates,
			filepath.Join("..", "..", path),
			filepath.Join("..", path),
		)
	}

	for _, candidate := range candidates {
		if info, err := os.Stat(candidate); err == nil && !info.IsDir() {
			return candidate, true
		}
	}
	return path, false
}

// LoadStarSaviorExcel reads and caches the Characters and Arcana sheets from path, reloading when the file changes.
func LoadStarSaviorExcel(path string) ([]StarSaviorUnit, []StarSaviorArcana, *StarSaviorExcelMeta, bool) {
	resolved, exists := ResolveStarSaviorExcelPath(path)
	if !exists {
		return nil, nil, &StarSaviorExcelMeta{
			Path:   path,
			Loaded: false,
		}, false
	}

	info, err := os.Stat(resolved)
	if err != nil {
		return nil, nil, &StarSaviorExcelMeta{
			Path:   path,
			Loaded: false,
		}, false
	}

	starSaviorExcelMu.RLock()
	cacheHit := starSaviorExcelCache.path == resolved &&
		starSaviorExcelCache.modTime.Equal(info.ModTime()) &&
		starSaviorExcelCache.size == info.Size()
	if cacheHit {
		saviors := cloneStarSaviorUnits(starSaviorExcelCache.saviors)
		arcanas := cloneStarSaviorArcanas(starSaviorExcelCache.arcanas)
		loadedAt := starSaviorExcelCache.loaded.Format("2006-01-02 15:04")
		starSaviorExcelMu.RUnlock()
		return saviors, arcanas, &StarSaviorExcelMeta{
			Path:           path,
			Loaded:         true,
			LoadedAt:       &loadedAt,
			CharacterCount: len(saviors),
			ArcanaCount:    len(arcanas),
		}, true
	}
	starSaviorExcelMu.RUnlock()

	saviors, arcanas, err := parseStarSaviorWorkbook(resolved)
	if err != nil {
		return nil, nil, &StarSaviorExcelMeta{
			Path:   path,
			Loaded: false,
		}, false
	}

	now := time.Now().UTC()
	starSaviorExcelMu.Lock()
	starSaviorExcelCache.path = resolved
	starSaviorExcelCache.modTime = info.ModTime()
	starSaviorExcelCache.size = info.Size()
	starSaviorExcelCache.saviors = cloneStarSaviorUnits(saviors)
	starSaviorExcelCache.arcanas = cloneStarSaviorArcanas(arcanas)
	starSaviorExcelCache.loaded = now
	starSaviorExcelMu.Unlock()

	loadedAt := now.Format("2006-01-02 15:04")
	return saviors, arcanas, &StarSaviorExcelMeta{
		Path:           path,
		Loaded:         true,
		LoadedAt:       &loadedAt,
		CharacterCount: len(saviors),
		ArcanaCount:    len(arcanas),
	}, true
}

func parseStarSaviorWorkbook(path string) ([]StarSaviorUnit, []StarSaviorArcana, error) {
	f, err := excelize.OpenFile(path)
	if err != nil {
		return nil, nil, err
	}
	defer func() { _ = f.Close() }()

	saviors := parseCharactersSheet(f)
	arcanas := parseArcanaSheet(f)

	return saviors, arcanas, nil
}

func parseCharactersSheet(f *excelize.File) []StarSaviorUnit {
	rows, err := f.GetRows("Characters")
	if err != nil || len(rows) < 2 {
		return []StarSaviorUnit{}
	}

	cols := headerIndexMap(rows[0])
	units := make([]StarSaviorUnit, 0, len(rows)-1)
	seenIDs := make(map[string]int, len(rows)-1)

	for _, row := range rows[1:] {
		name := cellString(row, cols, "name")
		if name == "" {
			continue
		}

		id := uniqueSlug(name, seenIDs)
		role := cellString(row, cols, "role")
		if role == "" {
			role = cellString(row, cols, "class")
		}
		role = normalizeRole(role)
		rarity := strings.ToUpper(cellString(row, cols, "rarity"))
		if rarity == "" {
			rarity = "SSR"
		}

		attrPtr := cellStringPtr(row, cols, "attribute")
		if attrPtr == nil {
			attrPtr = cellStringPtr(row, cols, "element")
		}

		starsPtr := cellIntPtr(row, cols, "stars")
		if starsPtr == nil {
			starsPtr = cellIntPtr(row, cols, "limitbreak")
		}

		level := cellIntValue(row, cols, "level", 0)
		maxLevel := cellIntValue(row, cols, "maxlevel", 300)
		if maxLevel <= 0 {
			maxLevel = 300
		}

		affectionPtr := cellIntPtr(row, cols, "affectionlevel")
		bondLevel := 0
		if affectionPtr != nil {
			bondLevel = *affectionPtr
		}

		titlePtr := cellStringPtr(row, cols, "title")
		titleVal := ""
		if titlePtr != nil {
			titleVal = *titlePtr
		}

		buildStatus := normalizeBuildStatus(cellString(row, cols, "buildstatus"), level)
		imageRaw := cellString(row, cols, "image")
		imgURL := resolveStarSaviorAsset(imageRaw, name, titleVal, "characters")

		unit := StarSaviorUnit{
			ID:             id,
			Name:           name,
			Role:           role,
			Rarity:         rarity,
			Level:          level,
			MaxLevel:       maxLevel,
			BondLevel:      bondLevel,
			BuildStatus:    buildStatus,
			ThumbnailURL:   imgURL,
			StandImageURL:  imgURL,
			BackImageURL:   "",
			Title:          titlePtr,
			Attribute:      attrPtr,
			Element:        attrPtr,
			Stars:          clampIntPtr(starsPtr, 0, 3),
			StellarSigil:   clampIntPtr(cellIntPtr(row, cols, "stellarsigil"), 0, 7),
			StarLink:       cellBoolPtr(row, cols, "starlink"),
			CombatPower:    cellIntPtr(row, cols, "combatpower"),
			Resonance:      cellIntPtr(row, cols, "resonance"),
			AffectionLevel: affectionPtr,
		}

		if stats := parseStats(row, cols); stats != nil {
			unit.Stats = stats
		}

		unit.Skills = parseSkills(row, cols)

		if archive := parseArchive(row, cols); archive != nil {
			unit.StellarArchive = archive
		}

		unit.Gear = parseGear(row, cols)
		unit.GearSets = parseGearSets(row, cols)
		units = append(units, unit)
	}

	return units
}

func parseArcanaSheet(f *excelize.File) []StarSaviorArcana {
	rows, err := f.GetRows("Arcana")
	if err != nil || len(rows) < 2 {
		return []StarSaviorArcana{}
	}

	cols := headerIndexMap(rows[0])
	items := make([]StarSaviorArcana, 0, len(rows)-1)
	seenIDs := make(map[string]int, len(rows)-1)

	for _, row := range rows[1:] {
		name := cellString(row, cols, "name")
		if name == "" {
			continue
		}

		breakLimit := cellIntValue(row, cols, "breaklimit", 0)
		if breakLimit < 0 {
			breakLimit = 0
		}
		if breakLimit > 3 {
			breakLimit = 3
		}

		imageRaw := cellString(row, cols, "image")
		imgURL := resolveStarSaviorAsset(imageRaw, name, "", "arcana")
		var imgPtr *string
		if imgURL != "" {
			imgPtr = strPtr(imgURL)
		}

		items = append(items, StarSaviorArcana{
			ID:         uniqueSlug(name, seenIDs),
			Name:       name,
			Level:      cellIntPtr(row, cols, "level"),
			BreakLimit: breakLimit,
			ImageURL:   imgPtr,
			Notes:      cellStringPtr(row, cols, "notes"),
		})
	}

	return items
}

func parseStats(row []string, cols map[string]int) *StarSaviorStats {
	s := &StarSaviorStats{
		ATK:       cellIntPtr(row, cols, "atk"),
		HP:        cellIntPtr(row, cols, "hp"),
		DEF:       cellIntPtr(row, cols, "def"),
		SPD:       cellIntPtr(row, cols, "spd"),
		CritRate:  cellStringPtr(row, cols, "critrate"),
		CritDmg:   cellStringPtr(row, cols, "critdmg"),
		EffectHit: cellStringPtr(row, cols, "effecthit"),
		EffectRes: cellStringPtr(row, cols, "effectres"),
	}
	if s.ATK == nil && s.HP == nil && s.DEF == nil && s.SPD == nil &&
		s.CritRate == nil && s.CritDmg == nil && s.EffectHit == nil && s.EffectRes == nil {
		return nil
	}
	return s
}

func parseSkills(row []string, cols map[string]int) []StarSaviorSkill {
	defs := []struct {
		slot    string
		nameKey string
		lvKey   string
	}{
		{"Unique Passive", "passiveskill", "passivelv"},
		{"Basic Skill", "basicskill", "basiclv"},
		{"Special Skill", "specialskill", "speciallv"},
		{"Ultimate Skill", "ultimateskill", "ultimatelv"},
	}

	skills := make([]StarSaviorSkill, 0, len(defs))
	for _, d := range defs {
		skills = append(skills, StarSaviorSkill{
			Slot:  d.slot,
			Name:  cellStringPtr(row, cols, d.nameKey),
			Level: cellIntPtr(row, cols, d.lvKey),
		})
	}
	return skills
}

func parseArchive(row []string, cols map[string]int) *StarSaviorArchive {
	a := &StarSaviorArchive{
		Grade: cellStringPtr(row, cols, "archivegrade"),
		Power: cellIntPtr(row, cols, "archivepower"),
		SB:    cellIntPtr(row, cols, "archivesb"),
		SE:    cellIntPtr(row, cols, "archivese"),
		SG:    cellIntPtr(row, cols, "archivesg"),
		C:     cellIntPtr(row, cols, "archivec"),
		E:     cellIntPtr(row, cols, "archivee"),
	}
	if a.Grade == nil && a.Power == nil && a.SB == nil && a.SE == nil &&
		a.SG == nil && a.C == nil && a.E == nil {
		return nil
	}
	return a
}

func parseGear(row []string, cols map[string]int) []StarSaviorGearSlot {
	gear := make([]StarSaviorGearSlot, 0, len(starSaviorGearSlots))
	for i, slotName := range starSaviorGearSlots {
		raw := cellString(row, cols, fmt.Sprintf("gear%d", i+1))
		if raw == "" {
			gear = append(gear, StarSaviorGearSlot{
				Slot:     slotName,
				Equipped: false,
			})
			continue
		}

		item := StarSaviorGearSlot{
			Slot:     slotName,
			Label:    strPtr(raw),
			Equipped: true,
		}

		mainPart := raw
		if left, right, ok := strings.Cut(raw, "|"); ok {
			mainPart = strings.TrimSpace(left)
			setName := strings.TrimSpace(right)
			if setName != "" {
				item.SetName = strPtr(setName)
			}
		}

		for _, tok := range strings.Fields(mainPart) {
			upper := strings.ToUpper(tok)
			if strings.HasPrefix(upper, "T") && len(upper) <= 3 && item.Tier == nil {
				t := upper
				item.Tier = strPtr(t)
			} else if strings.HasPrefix(tok, "+") && item.Enhance == nil {
				e := tok
				item.Enhance = strPtr(e)
			}
		}

		gear = append(gear, item)
	}
	return gear
}

func parseGearSets(row []string, cols map[string]int) []string {
	keys := []string{"gearset1", "gearset2", "gearset3"}
	sets := make([]string, 0, len(keys))
	for _, key := range keys {
		if val := cellString(row, cols, key); val != "" {
			sets = append(sets, val)
		}
	}
	if len(sets) == 0 {
		return nil
	}
	return sets
}

func resolveStarSaviorAsset(rawImage, name, title, subdir string) string {
	raw := strings.TrimSpace(rawImage)
	if strings.HasPrefix(raw, "http://") || strings.HasPrefix(raw, "https://") || strings.HasPrefix(raw, "/assets/") {
		return raw
	}

	candidates := make([]string, 0, 13)
	if raw != "" {
		candidates = append(candidates, raw)
	}

	slug := makeSlug(name)
	titleSlug := makeSlug(title)
	if slug != "" && titleSlug != "" {
		variant := slug + "-" + titleSlug
		for _, ext := range starSaviorImgExts {
			candidates = append(candidates, variant+ext)
		}
	}
	if slug != "" {
		for _, ext := range starSaviorImgExts {
			candidates = append(candidates, slug+ext)
		}
	}

	for _, candidate := range candidates {
		if fileExistsUnderStarSavior(subdir, candidate) {
			return fmt.Sprintf("/assets/games/starsavior/%s/%s", subdir, filepath.ToSlash(candidate))
		}
	}

	return ""
}

func fileExistsUnderStarSavior(subdir, fileName string) bool {
	clean := filepath.Clean(fileName)
	if strings.HasPrefix(clean, "..") || filepath.IsAbs(clean) {
		return false
	}

	roots := []string{
		filepath.Join("public", "assets", "games", "starsavior", subdir),
		filepath.Join("Assets", "StarSavior", subdir),
		filepath.Join("..", "..", "public", "assets", "games", "starsavior", subdir),
		filepath.Join("..", "..", "Assets", "StarSavior", subdir),
	}

	for _, root := range roots {
		if info, err := os.Stat(filepath.Join(root, clean)); err == nil && !info.IsDir() {
			return true
		}
	}
	return false
}

// GenerateStarSaviorExcelTemplate writes a formatted starter workbook populated with Tyria's verified stats, partial roster rows, and sample Arcanas.
func GenerateStarSaviorExcelTemplate(outputPath string) error {
	f := excelize.NewFile()
	defer func() { _ = f.Close() }()

	if err := f.SetSheetName("Sheet1", "Characters"); err != nil {
		return err
	}
	if _, err := f.NewSheet("Arcana"); err != nil {
		return err
	}

	headerStyle, err := f.NewStyle(&excelize.Style{
		Font: &excelize.Font{Bold: true, Color: "#F8FAFC", Size: 11},
		Fill: excelize.Fill{Type: "pattern", Color: []string{"#0F172A"}, Pattern: 1},
		Alignment: &excelize.Alignment{
			Horizontal: "center",
			Vertical:   "center",
		},
		Border: []excelize.Border{
			{Type: "bottom", Color: "#38BDF8", Style: 2},
		},
	})
	if err != nil {
		return err
	}

	if err := writeSheetHeaders(f, "Characters", characterHeaders, headerStyle); err != nil {
		return err
	}
	if err := writeSheetHeaders(f, "Arcana", arcanaHeaders, headerStyle); err != nil {
		return err
	}

	characterRows := [][]any{
		{
			"Tyria", "Executor", "Striker", "Sun", "SSR", 3, 4,
			294, 300, true, 89687, 10,
			60, "Maxed", "",
			13341, 59084, 4377, 179, "77.10%", "79.10%", "121.52%", "11.48%",
			"Guillotine Executor", 4, "Prelude to the End", 8,
			"Requiem of Ruin", 9, "Crescendo of Sorrow", 10,
			"SF", 9427, 838, 624, 542, 223, 102,
			"T2 +15", "T2 +15", "T2 +15", "T2 +15", "T2 +15", "T2 +15",
			"Insight Set", "Valor Set", "",
		},
		{"Rosaria", "", "", "", "SSR", 3, 2, 294, 300, true, "", "", "", "In Progress", ""},
		{"Charlotte", "", "", "", "SSR", 3, 1, 294, 300, true, "", "", "", "In Progress", ""},
		{"Fei", "", "", "", "SSR", 3, "", 294, 300, true, "", "", "", "In Progress", ""},
		{"Luna", "", "", "", "SSR", 2, "", 294, 300, true, "", "", "", "In Progress", ""},
		{"Amora", "", "", "", "SSR", 1, "", 294, 300, true, "", "", "", "In Progress", ""},
		{"Asherah", "Shifter", "", "", "SSR", 1, "", 294, 300, true, "", "", "", "Planned", ""},
	}

	for i, row := range characterRows {
		cell, _ := excelize.CoordinatesToCellName(1, i+2)
		if err := f.SetSheetRow("Characters", cell, &row); err != nil {
			return err
		}
	}

	arcanaRows := [][]any{
		{"Starlight Covenant", 50, 3, "", "Contoh Arcana MLB 3★"},
		{"Astral Vanguard", 40, 2, "", "Contoh Arcana 2★"},
		{"Echoes of Dawn", 30, 1, "", "Contoh Arcana 1★"},
		{"Silent Horizon", 1, 0, "", "Contoh Arcana 0★ (belum break limit)"},
	}
	for i, row := range arcanaRows {
		cell, _ := excelize.CoordinatesToCellName(1, i+2)
		if err := f.SetSheetRow("Arcana", cell, &row); err != nil {
			return err
		}
	}

	_ = f.SetColWidth("Characters", "A", "A", 18)
	_ = f.SetColWidth("Characters", "B", "O", 14)
	_ = f.SetColWidth("Characters", "P", "W", 12)
	_ = f.SetColWidth("Characters", "X", "AE", 20)
	_ = f.SetColWidth("Characters", "AF", "AL", 13)
	_ = f.SetColWidth("Characters", "AM", "AR", 18)
	_ = f.SetColWidth("Characters", "AS", "AU", 18)
	_ = f.SetColWidth("Arcana", "A", "A", 24)
	_ = f.SetColWidth("Arcana", "B", "D", 14)
	_ = f.SetColWidth("Arcana", "E", "E", 34)

	if err := addStarSaviorValidations(f); err != nil {
		return err
	}

	_ = f.SetPanes("Characters", &excelize.Panes{
		Freeze:      true,
		YSplit:      1,
		TopLeftCell: "A2",
		ActivePane:  "bottomLeft",
	})
	_ = f.SetPanes("Arcana", &excelize.Panes{
		Freeze:      true,
		YSplit:      1,
		TopLeftCell: "A2",
		ActivePane:  "bottomLeft",
	})

	if err := os.MkdirAll(filepath.Dir(outputPath), 0o755); err != nil {
		return err
	}
	return f.SaveAs(outputPath)
}

// ApplyStarSaviorExcelValidations attaches official dropdown data validations to an existing workbook without discarding user edits.
func ApplyStarSaviorExcelValidations(path string) error {
	f, err := excelize.OpenFile(path)
	if err != nil {
		return err
	}
	defer func() { _ = f.Close() }()

	if rows, err := f.GetRows("Characters"); err == nil && len(rows) > 1 {
		cols := headerIndexMap(rows[0])
		if nameIdx, hasName := cols["name"]; hasName {
			if attrIdx, hasAttr := cols["attribute"]; hasAttr {
				for rIdx := 1; rIdx < len(rows); rIdx++ {
					row := rows[rIdx]
					if nameIdx < len(row) && strings.EqualFold(strings.TrimSpace(row[nameIdx]), "Tyria") {
						currentAttr := ""
						if attrIdx < len(row) {
							currentAttr = strings.TrimSpace(row[attrIdx])
						}
						if currentAttr == "" {
							cell, _ := excelize.CoordinatesToCellName(attrIdx+1, rIdx+1)
							_ = f.SetCellValue("Characters", cell, "Sun")
						}
					}
				}
			}
		}
	}

	if err := addStarSaviorValidations(f); err != nil {
		return err
	}

	return f.Save()
}

func addStarSaviorValidations(f *excelize.File) error {
	charCols := map[string]int{}
	if rows, err := f.GetRows("Characters"); err == nil && len(rows) > 0 {
		charCols = headerIndexMap(rows[0])
	}

	colSqref := func(cols map[string]int, key, fallbackCol string) string {
		colName := fallbackCol
		if idx, ok := cols[key]; ok && idx >= 0 {
			if name, err := excelize.ColumnNumberToName(idx + 1); err == nil {
				colName = name
			}
		}
		return fmt.Sprintf("%s2:%s200", colName, colName)
	}

	charDrops := []struct {
		key      string
		fallback string
		values   []string
	}{
		{"role", "C", []string{"Defender", "Striker", "Ranger", "Caster", "Assassin", "Supporter"}},
		{"attribute", "D", []string{"Sun", "Moon", "Star", "Order", "Chaos"}},
		{"rarity", "E", []string{"SSR", "SR"}},
		{"stars", "F", []string{"0", "1", "2", "3"}},
		{"stellarsigil", "G", []string{"0", "1", "2", "3", "4", "5", "6", "7"}},
		{"starlink", "J", []string{"TRUE", "FALSE"}},
		{"buildstatus", "N", []string{"Maxed", "In Progress", "Planned"}},
		{"gearset1", "AS", officialStarSaviorGearSets},
		{"gearset2", "AT", officialStarSaviorGearSets},
		{"gearset3", "AU", officialStarSaviorGearSets},
	}

	for _, d := range charDrops {
		sqref := colSqref(charCols, d.key, d.fallback)
		_ = f.DeleteDataValidation("Characters", sqref)
		dv := excelize.NewDataValidation(true)
		dv.Sqref = sqref
		if err := dv.SetDropList(d.values); err != nil {
			return err
		}
		if err := f.AddDataValidation("Characters", dv); err != nil {
			return err
		}
	}

	arcCols := map[string]int{}
	if rows, err := f.GetRows("Arcana"); err == nil && len(rows) > 0 {
		arcCols = headerIndexMap(rows[0])
	}
	arcSqref := colSqref(arcCols, "breaklimit", "C")
	_ = f.DeleteDataValidation("Arcana", arcSqref)
	arcDV := excelize.NewDataValidation(true)
	arcDV.Sqref = arcSqref
	if err := arcDV.SetDropList([]string{"0", "1", "2", "3"}); err != nil {
		return err
	}
	return f.AddDataValidation("Arcana", arcDV)
}

func writeSheetHeaders(f *excelize.File, sheet string, headers []string, style int) error {
	row := make([]any, len(headers))
	for i, h := range headers {
		row[i] = h
	}
	if err := f.SetSheetRow(sheet, "A1", &row); err != nil {
		return err
	}
	lastCol, err := excelize.CoordinatesToCellName(len(headers), 1)
	if err != nil {
		return err
	}
	if err := f.SetCellStyle(sheet, "A1", lastCol, style); err != nil {
		return err
	}
	return f.SetRowHeight(sheet, 1, 24)
}

func headerIndexMap(headerRow []string) map[string]int {
	replacer := strings.NewReplacer(" ", "", "_", "", "-", "")
	m := make(map[string]int, len(headerRow))
	for i, h := range headerRow {
		key := replacer.Replace(strings.ToLower(strings.TrimSpace(h)))
		if key != "" {
			m[key] = i
		}
	}
	return m
}

func normalizeRole(raw string) string {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "Unknown"
	}
	if strings.EqualFold(trimmed, "support") {
		return "Supporter"
	}
	return trimmed
}

func cellString(row []string, cols map[string]int, key string) string {
	idx, ok := cols[key]
	if !ok || idx < 0 || idx >= len(row) {
		return ""
	}
	return strings.TrimSpace(row[idx])
}

func cellStringPtr(row []string, cols map[string]int, key string) *string {
	v := cellString(row, cols, key)
	if v == "" {
		return nil
	}
	return strPtr(v)
}

func cellIntPtr(row []string, cols map[string]int, key string) *int {
	raw := cellString(row, cols, key)
	if raw == "" {
		return nil
	}
	cleaned := strings.ReplaceAll(raw, ",", "")
	cleaned = strings.TrimSpace(cleaned)
	if v, err := strconv.Atoi(cleaned); err == nil {
		return intPtr(v)
	}
	if fv, err := strconv.ParseFloat(cleaned, 64); err == nil {
		return intPtr(int(math.Round(fv)))
	}
	return nil
}

func cellIntValue(row []string, cols map[string]int, key string, fallback int) int {
	if ptr := cellIntPtr(row, cols, key); ptr != nil {
		return *ptr
	}
	return fallback
}

func cellBoolPtr(row []string, cols map[string]int, key string) *bool {
	raw := strings.ToLower(cellString(row, cols, key))
	switch raw {
	case "true", "1", "yes", "ya", "active":
		b := true
		return &b
	case "false", "0", "no", "tidak", "inactive":
		b := false
		return &b
	default:
		return nil
	}
}

func clampIntPtr(v *int, minVal, maxVal int) *int {
	if v == nil {
		return nil
	}
	n := *v
	if n < minVal {
		n = minVal
	}
	if n > maxVal {
		n = maxVal
	}
	return intPtr(n)
}

func normalizeBuildStatus(raw string, level int) string {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "maxed", "max":
		return "Maxed"
	case "in progress", "progress", "building":
		return "In Progress"
	case "planned", "plan", "todo":
		return "Planned"
	default:
		if level <= 0 {
			return "Planned"
		}
		return "In Progress"
	}
}

func makeSlug(name string) string {
	slug := strings.ToLower(strings.TrimSpace(name))
	slug = nonSlugPattern.ReplaceAllString(slug, "-")
	return strings.Trim(slug, "-")
}

func uniqueSlug(name string, seen map[string]int) string {
	base := makeSlug(name)
	if base == "" {
		base = "item"
	}
	count := seen[base]
	seen[base] = count + 1
	if count == 0 {
		return base
	}
	return fmt.Sprintf("%s-%d", base, count+1)
}

func cloneStarSaviorUnits(src []StarSaviorUnit) []StarSaviorUnit {
	if src == nil {
		return nil
	}
	out := make([]StarSaviorUnit, len(src))
	for i, u := range src {
		if u.GearSets != nil {
			u.GearSets = append([]string(nil), u.GearSets...)
		}
		out[i] = u
	}
	return out
}

func cloneStarSaviorArcanas(src []StarSaviorArcana) []StarSaviorArcana {
	if src == nil {
		return nil
	}
	out := make([]StarSaviorArcana, len(src))
	copy(out, src)
	return out
}
