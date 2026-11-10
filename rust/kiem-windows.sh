#!/bin/sh
# Kiểm biên dịch phần mã Windows (cfg(windows): cửa sổ, khay, console) ngay trên Linux:
#   ./kiem-windows.sh [đối số thêm cho cargo check]
# `cargo check` không link, nên SQLite (bundled, C) chỉ cần "biên dịch" ra object
# rỗng: trình biên dịch giả dưới đây chuyển lệnh dò họ trình biên dịch (-E) cho
# clang thật, còn lệnh biên dịch thì ra object rỗng. Cần: clang, llvm-lib và
# rust-std cho x86_64-pc-windows-msvc (rustup target add x86_64-pc-windows-msvc).
set -e
cd "$(dirname "$0")"
tam="${TMPDIR:-/tmp}/pp-kiem-windows"
mkdir -p "$tam"
cat > "$tam/cc" <<'CC'
#!/bin/sh
for a in "$@"; do [ "$a" = "-E" ] && exec clang "$@"; done
out=""; prev=""
for a in "$@"; do
  [ "$prev" = "-o" ] && out="$a"
  prev="$a"
done
[ -n "$out" ] || exec clang "$@"
printf '' | clang --target=x86_64-pc-windows-msvc -x c -c - -o "$out"
CC
chmod +x "$tam/cc"
CC_x86_64_pc_windows_msvc="$tam/cc" AR_x86_64_pc_windows_msvc=llvm-lib \
  cargo check --target x86_64-pc-windows-msvc "$@"
