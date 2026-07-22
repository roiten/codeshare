#!/bin/bash

# Функция для рекурсивного обхода директорий
dump_directory() {
    local dir="$1"
    local prefix="$2"
    
    # Перебираем все элементы в директории
    for item in "$dir"/*; do
        # Проверяем, существует ли элемент
        [ -e "$item" ] || continue
        
        # Получаем имя элемента
        local name=$(basename "$item")
        
        # Проверяем, не является ли элемент node_modules
        if [[ "$name" == "node_modules" ]]; then
            echo "  [$prefix$name/] (игнорируется)"
            continue
        fi
        
        # Если это директория
        if [ -d "$item" ]; then
            echo "[$prefix$name/]"
            # Рекурсивно обходим поддиректорию
            dump_directory "$item" "$prefix$name/"
        # Если это файл
        elif [ -f "$item" ]; then
            echo "$prefix$name"
            echo "---"
            cat "$item"
            echo "---"
            echo
        fi
    done
}

# Проверяем, что передан аргумент
if [ $# -eq 0 ]; then
    echo "Usage: $0 <directory>"
    exit 1
fi

# Проверяем, что директория существует
if [ ! -d "$1" ]; then
    echo "Error: Directory '$1' does not exist"
    exit 1
fi

# Запускаем дамп
dump_directory "$1" ""
