#!/usr/bin/env bash
# Install the partnership skills for Claude Code.
#
#   ./install.sh                     all skills, user level (~/.claude/skills)
#   ./install.sh --project           all skills, this project (.claude/skills)
#   ./install.sh deal-structure-designer negotiation-prep
#                                    only the named skills
#   ./install.sh --list              list the available skills
set -euo pipefail

usage() { sed -n '2,8p' "$0"; }

src="$(cd "$(dirname "$0")" && pwd)/skills"
dest="$HOME/.claude/skills"
names=()
list=0

for arg in "$@"; do
  case "$arg" in
    --project) dest="$PWD/.claude/skills" ;;
    --list) list=1 ;;
    -h|--help) usage; exit 0 ;;
    -*)
      echo "Unknown option: $arg" >&2
      usage >&2
      exit 2
      ;;
    *)
      # Accept tab-completed paths such as skills/negotiation-prep/ or
      # ./skills/negotiation-prep/.
      name="${arg%/}"
      name="${name#./}"
      name="${name#skills/}"
      # Drop the category folder: 3-deal/negotiation-prep is just negotiation-prep.
      [[ "$name" =~ ^[0-9]-[a-z-]+/([^/]+)$ ]] && name="${BASH_REMATCH[1]}"
      # Skip repeats so the summary counts each skill once.
      case " ${names[*]:-} " in
        *" $name "*) ;;
        *) names+=("$name") ;;
      esac
      ;;
  esac
done

if [ "$list" -eq 1 ]; then
  for dir in "$src"/*/*/; do basename "$dir"; done
  exit 0
fi

if [ ${#names[@]} -eq 0 ]; then
  for dir in "$src"/*/*/; do names+=("$(basename "$dir")"); done
fi

# Skills are grouped in category folders here but install side by side.
find_skill() {
  local dir
  for dir in "$src"/*/"$1"/; do
    [ -f "$dir/SKILL.md" ] && { echo "${dir%/}"; return; }
  done
  return 0
}

# Check every name first so a typo does not leave a partial install behind.
# A name must be a single folder under skills/: anything with a slash, such
# as ../skills/x, would point rm -rf below at a path outside the destination.
for name in "${names[@]}"; do
  if [[ "$name" == */* ]] || [ -z "$(find_skill "$name")" ]; then
    echo "Unknown skill: $name" >&2
    exit 1
  fi
done

mkdir -p "$dest"
for name in "${names[@]}"; do
  rm -rf "${dest:?}/$name"
  cp -R "$(find_skill "$name")" "$dest/$name"
  # Links between skills lose the category folder, to match the flat install.
  sed -E -i.bak 's#\]\(\.\./\.\./[0-9]-[a-z-]+/#](../#g' "$dest/$name/SKILL.md"
  rm "$dest/$name/SKILL.md.bak"
  echo "Installed $name"
done
echo "Done: ${#names[@]} skill(s) in $dest"
