#!/usr/bin/env bash
# Install Kalender Bali into the current user's GNOME Shell extensions.
#   ./install.sh          copy files (normal install)
#   ./install.sh --dev    symlink to this checkout (for development)
set -euo pipefail

UUID="kalender-bali@koyoroyo.local"
SRC="$(cd "$(dirname "$0")" && pwd)/$UUID"
DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$UUID"

command -v glib-compile-schemas >/dev/null || {
    echo "glib-compile-schemas not found (install libglib2.0-bin)" >&2
    exit 1
}

glib-compile-schemas "$SRC/schemas"
mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"

if [[ "${1:-}" == "--dev" ]]; then
    ln -s "$SRC" "$DEST"
    echo "Symlinked $DEST -> $SRC"
else
    cp -r "$SRC" "$DEST"
    echo "Installed to $DEST"
fi

# gnome-extensions enable appends to the enabled list; it never removes others.
if gnome-extensions enable "$UUID" 2>/dev/null; then
    echo "Enabled $UUID"
else
    echo "GNOME Shell has not loaded the extension yet."
fi

cat <<MSG

Next step (Wayland): log out and log back in, then run:
    gnome-extensions enable $UUID
MSG
