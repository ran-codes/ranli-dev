# preview.just v1.1.0
# Shipped by ran-harness /setup. DO NOT EDIT this copy: /setup re-stamps it.
# The sites are declared in site-preview.json, beside this file.
# `just preview` is left to the repo: these two name the kind of site they serve.

# Live-preview a Quarto website on this worktree's own port: just preview-quarto [site]
preview-quarto *args:
    @node "{{source_directory()}}/site-preview.mjs" --type quarto {{args}}

# Live-preview a Docusaurus site on this worktree's own port: just preview-docusaurus [site]
preview-docusaurus *args:
    @node "{{source_directory()}}/site-preview.mjs" --type docusaurus {{args}}
