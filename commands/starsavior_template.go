package commands

import (
	"context"
	"fmt"
	"os"

	"go.laravel.com/console"

	"app/data"
)

// StarSaviorTemplate generates the starter data/starsavior.xlsx workbook for manual tracking.
type StarSaviorTemplate struct{}

func (*StarSaviorTemplate) Name() string { return "starsavior:template" }
func (*StarSaviorTemplate) Description() string {
	return "Generate starter data/starsavior.xlsx workbook (skips if file already exists)"
}

func (*StarSaviorTemplate) Run(ctx context.Context, c *console.Console) error {
	if _, err := os.Stat(data.StarSaviorExcelPath); err == nil {
		if err := data.ApplyStarSaviorExcelValidations(data.StarSaviorExcelPath); err != nil {
			return err
		}
		c.Line(fmt.Sprintf("Updated %s with dropdown validations (existing edits preserved).", data.StarSaviorExcelPath))
		return nil
	}

	if err := data.GenerateStarSaviorExcelTemplate(data.StarSaviorExcelPath); err != nil {
		return err
	}

	c.Line(fmt.Sprintf("Generated %s with Characters and Arcana sheets.", data.StarSaviorExcelPath))
	return nil
}
