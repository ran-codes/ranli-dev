-- Breadcrumb trail above the title on topic pages, e.g. "Topics › Claude Code › Glossary".
-- Quarto only builds breadcrumbs from a sidebar, and this site has none, so the trail is
-- emitted into the body with Quarto's own breadcrumb markup and moved into the title block
-- by a small script (Pandoc filters cannot reach the title block). Applies to
-- topics/<slug>/*.qmd and *.md; no-op everywhere else.

local function esc(s)
  return (s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
end

-- Title from a .qmd's front matter, without rendering it.
local function front_matter_title(path)
  local f = io.open(path, "r")
  if not f then return nil end
  local text = f:read("a")
  f:close()
  local title = text:match("\ntitle:%s*\"([^\"\n]+)\"") or text:match("\ntitle:%s*([^\n]+)")
  return title
end

function Pandoc(doc)
  if FORMAT ~= "html" then return doc end
  local dir = quarto.project.directory
  local input = quarto.doc.input_file
  if not dir or not input then return doc end
  local rel = input:sub(#dir + 2):gsub("\\", "/")
  local slug, page = rel:match("^topics/([^/]+)/([^/]+)%.q?md$")
  if not slug then return doc end

  local topic_title = front_matter_title(dir .. "/topics/" .. slug .. "/index.qmd") or slug
  local items = { '<li class="breadcrumb-item"><a href="/topics.html">Topics</a></li>' }
  if page == "index" then
    table.insert(items, string.format(
      '<li class="breadcrumb-item active" aria-current="page">%s</li>', esc(topic_title)))
  else
    table.insert(items, string.format(
      '<li class="breadcrumb-item"><a href="/topics/%s/">%s</a></li>', slug, esc(topic_title)))
    local page_title = doc.meta.title and pandoc.utils.stringify(doc.meta.title) or page
    table.insert(items, string.format(
      '<li class="breadcrumb-item active" aria-current="page">%s</li>', esc(page_title)))
  end

  local html = string.format([[
<nav class="quarto-page-breadcrumbs quarto-title-breadcrumbs topics-breadcrumbs" aria-label="breadcrumb" hidden><ol class="breadcrumb">%s</ol></nav>
<script>
document.addEventListener("DOMContentLoaded", function () {
  var crumbs = document.querySelector(".topics-breadcrumbs");
  var title = document.querySelector("#title-block-header .quarto-title");
  if (!crumbs || !title) return;
  title.insertBefore(crumbs, title.firstChild);
  crumbs.hidden = false;
});
</script>]], table.concat(items))
  doc.blocks:insert(1, pandoc.RawBlock("html", html))
  return doc
end
