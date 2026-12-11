#!/bin/sh
# Claude Code status line: context tokens as a battery, then model and effort; yellow from 100K tokens (Catppuccin Mocha green and yellow).
jq -r '
  (.context_window // {}) as $c
  | ($c.context_window_size // 200000) as $size
  | (($c.current_usage // {}) | (.input_tokens // 0) + (.cache_creation_input_tokens // 0) + (.cache_read_input_tokens // 0)) as $cur
  | (if $cur > 0 then $cur else (($c.used_percentage // 0) * $size / 100) end | floor) as $used
  | ([10, ($used * 10 / $size | round)] | min) as $fill
  | (if $used >= 100000 then "\u001b[38;2;249;226;175m" else "\u001b[38;2;166;227;161m" end) as $colour
  | "\($colour)▕\("█" * $fill)\("░" * (10 - $fill))▏ \(($used / 1000) | round)K\u001b[0m \(.model.display_name // "")\(if .effort.level then " · \(.effort.level)" else "" end)"
'
