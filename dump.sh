#!/bin/bash

# dump.sh - выводит все файлы с их путями и содержимым
# Игнорирует: node_modules, .git, и другие скрытые папки
# Использование: ./dump.sh [directory]
# Пример: ./dump.sh . > output.txt
# Пример: ./dump.sh /path/to/dir > output.txt

SEARCH_DIR="${1:-.}"  # Если аргумент не передан, используем текущую директорию

if [ ! -d "$SEARCH_DIR" ]; then
    echo "Ошибка: директория '$SEARCH_DIR' не существует" >&2
    exit 1
fi

find "$SEARCH_DIR" -type f \
    -not -path "*/\.*" \
    -not -path "*/node_modules/*" \
    -not -path "*/dist/*" \
    -not -path "*/build/*" \
    -not -path "*/target/*" \
    -not -path "*/.next/*" \
    -not -path "*/__pycache__/*" \
    -not -path "*/.venv/*" \
    -not -path "*/venv/*" \
    | while IFS= read -r file; do
    echo "=== $file ==="
    cat "$file"
    echo
done