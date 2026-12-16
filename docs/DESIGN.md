# Design System — BACHAT CLUB

## Color Tokens & WCAG 2.2 AA Contrast Verification

| Token | Hex | Usage | Paired Background | Contrast Ratio | Status |
|---|---|---|---|---|---|
| `--bc-primary` | `#087F5B` | Primary buttons, active badges | `#FFFFFF` | 5.04:1 | Pass AA |
| `--bc-primary-deep` | `#064E3B` | Hover states, dark headers | `#FFFFFF` | 9.57:1 | Pass AAA |
| `--bc-mint` | `#E8F5EF` | Soft highlights, tier badges | `#064E3B` (text) | 8.75:1 | Pass AAA |
| `--bc-bg` | `#FAFAF7` | Page background | `#17211D` (text) | 15.6:1 | Pass AAA |
| `--bc-text` | `#17211D` | Primary text | `#FFFFFF` | 16.3:1 | Pass AAA |
| `--bc-text-secondary` | `#5B6660` | Body secondary text (<18px) | `#FAFAF7` | 5.45:1 | Pass AA |
| `--bc-muted-decor` | `#77817B` | Decorative icons/dividers only | `#FAFAF7` | 3.78:1 | Large/UI only |
| `--bc-accent` | `#F5C451` | Accent badges (dark text `#17211D` on yellow) | `#17211D` (text) | 10.2:1 | Pass AAA |
| `--bc-success` | `#16A36A` | Success states (use `#0F7A4F` for small text) | `#FFFFFF` | 3.32:1 / 5.2:1 | Pass (with dark text) |
| `--bc-error` | `#DC5454` | Error states (use `#B91C1C` for small text) | `#FFFFFF` | 4.02:1 / 6.4:1 | Pass (with `#B91C1C`) |

*Note: Yellow (`#F5C451`) is never used as text on white.*
