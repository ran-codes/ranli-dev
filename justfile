# Repo task runner. Run `just` to list recipes.

# Windows recipes run in PowerShell, so Git Bash is not required; macOS/Linux use sh.
set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

# List every recipe
default:
    @just --list

# Site preview, shipped by ran-harness /setup
import '.claude/ran-harness/preview.just'
