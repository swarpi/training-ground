-- Controlled Neovim config for the vim playground sidecar.
-- Loaded with `-u` (user config and plugins never run), plus
-- --noplugin -i NONE -n on the command line, so challenges behave
-- identically on every machine.

vim.opt.number = true
vim.opt.showcmd = true -- pending keys, bottom right (replaces the React status bar's pendingKeys)
vim.opt.ruler = true
vim.opt.laststatus = 2
vim.opt.cmdheight = 1
vim.opt.shortmess:append('I') -- no intro screen

vim.opt.swapfile = false
vim.opt.undofile = false
vim.opt.backup = false
vim.opt.writebackup = false
vim.opt.shada = ''

vim.opt.mouse = '' -- keyboard-only training
vim.opt.termguicolors = true

-- Challenges are plain text; keep behavior free of filetype surprises.
vim.cmd('filetype off')
vim.cmd('syntax off')

function _G.playground_mode()
  local m = vim.fn.mode()
  if m:match('^i') then
    return '-- INSERT --'
  elseif m:match('^R') then
    return '-- REPLACE --'
  elseif m:match('^[vV\22sS\19]') then
    return '-- VISUAL --'
  else
    return '-- NORMAL --'
  end
end

vim.opt.statusline = ' %{v:lua.playground_mode()}  %f %= utf-8  Ln %l, Col %c  %P '

-- Colors from the app's --ed-* palette (src/index.css) so the terminal reads
-- as part of the playground chrome rather than a stock nvim.
local palette = {
  bg = '#1a1814', -- --ed-bg
  statusbar = '#100e0b', -- --ed-statusbar
  text = '#e8e1d5', -- --ed-text
  dim = '#8b8275', -- --ed-dim
  gutter = '#4f493f', -- --ed-gutter
  gutter_on = '#9a9082', -- --ed-gutter-on
  row_active = '#211d18', -- --ed-row-active
  accent = '#d2693f', -- --accent-on-dark
  selection = '#3f281d', -- accent at 20% over bg (mirrors CodeMirror selection)
}

vim.opt.cursorline = true
vim.api.nvim_set_hl(0, 'Normal', { bg = palette.bg, fg = palette.text })
vim.api.nvim_set_hl(0, 'NormalNC', { bg = palette.bg, fg = palette.text })
vim.api.nvim_set_hl(0, 'StatusLine', { bg = palette.statusbar, fg = palette.text })
vim.api.nvim_set_hl(0, 'StatusLineNC', { bg = palette.statusbar, fg = palette.dim })
vim.api.nvim_set_hl(0, 'LineNr', { bg = palette.bg, fg = palette.gutter })
vim.api.nvim_set_hl(0, 'CursorLineNr', { bg = palette.bg, fg = palette.gutter_on })
vim.api.nvim_set_hl(0, 'CursorLine', { bg = palette.row_active })
vim.api.nvim_set_hl(0, 'Visual', { bg = palette.selection })
vim.api.nvim_set_hl(0, 'MsgArea', { bg = palette.bg, fg = palette.dim })
vim.api.nvim_set_hl(0, 'EndOfBuffer', { bg = palette.bg, fg = palette.gutter })
