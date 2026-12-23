# Predictive Analytics

Forecasting is limited to what the data can support. The toolkit refuses to predict when data is insufficient.

## Current status

No historical platform series is available in this environment:

- No product events export exists.
- No live Supabase access exists for invitation, RSVP, or view history.
- The template catalog is a single snapshot, not a time series.
- Only one local media inventory snapshot exists; there is no storage history.

Result: the real report marks the forecast as "not run" when no events file is supplied, and any events file with short history returns `insufficient-data`. No forecast is shown as a platform fact.

## Sufficiency rules

The linear-trend forecaster requires all of these:

1. At least one valid dated record.
2. Date range span of at least 14 calendar days, from first to last day.
3. At least 7 days with a non-zero count.
4. At least one metric to forecast.

Days inside the range with no events count as zero. Days outside valid dates are rejected by event validation first.

If a rule fails, the result is:

```json
{
  "status": "insufficient-data",
  "reason": "Need at least 14 days of history with data on at least 7 days; found 3 days and 1 active days.",
  "predictions": []
}
```

The CLI returns exit code 3 for this state.

## Method

When rules pass:

- Aggregate valid events into daily UTC counts for one metric (default `template_selected`), optionally for one `templateId`.
- Zero-fill missing days between first and last day.
- Fit ordinary least squares on day index: `y = intercept + slope * x`.
- Predict the next `horizon` days (default 7, max 60).
- Clamp negative estimates to 0 and round to 2 decimals.
- Label the result `status: "estimate"`, `method: "linear-trend-ols"`, with caveats.

The method is simple and inspectable. It does not model seasonality, promotions, or sudden changes.

## Forecast targets investigated

| Target | Data needed | Current status |
|---|---|---|
| Template demand | Daily `template_selected` counts over time | Needs event history export; no real export exists |
| Category popularity | Daily events with category or invitations by category over time | Category select events exist in the schema but no export; invitations need cloud export |
| Media storage growth | Periodic media inventory snapshots | Only one snapshot exists; cannot compute a trend |
| RSVP activity | Daily RSVP counts from `rsvps` over time | Private cloud data; needs aggregate export or SQL aggregate |
| Seasonal event interest | Multi-year history by category and calendar period | No historical data exists; cannot test seasonal claims |

## Output contract

An estimate includes:

- `history`: from, to, span days, active days, total.
- `slope_per_day`.
- `predictions`: list of `{day, estimate}`.
- `caveats`: estimate not fact; small samples and seasonal events can make it wrong; zeros are counted.

## Rules against misleading output

- Do not draw a forecast chart when status is `insufficient-data`.
- Do not call estimates "expected" or "predicted" numbers without the estimate label.
- Do not use a short spike (for example one event across three days) to claim a trend.
- Do not infer cultural or regional seasonality without evidence from the platform's own history.

## Seasonal event intelligence (Phase 08)

Available evidence today: category supply in the catalog (for example nikoh 126, fotiha 28) and no time data. This shows what exists, not when users want it.

What the platform can do now without assumptions:

- Keep a monthly snapshot of template catalog counts by category, so supply changes are visible over time.
- When real event history exists (at least one full year, ideally more), compare category selection or publication counts by month before planning seasonal template releases.
- Test any seasonal claim against the platform's own monthly counts, not general cultural assumptions.

No seasonal templates were added, removed, or reordered in this work.

## Testing

Covered by tests:

- 3-day data is refused.
- Empty data is refused.
- 21 days of the line `10 + 2*i` produces slope 2 and next-day estimate 52.00.
- Long span with only 4 active days is refused.
- Negative trend clamps to 0 when active-day rule passes.
- Event-level forecast filters by `templateId`.
- CLI returns exit code 3 on insufficient data.
